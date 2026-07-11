import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";

export const listStock = async (query: unknown) => {
  const { page, pageSize, search } = parsePaginationQuery(query);

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { sku: { contains: search, mode: "insensitive" as const } },
          { category: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: items.map((product) => ({
      ...product,
      visualStatus:
        product.stock === 0 ? "ZERADO" : product.stock <= product.minimumStock ? "BAIXO" : "NORMAL",
    })),
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const listStockMovements = async (query: unknown) => {
  const { page, pageSize } = parsePaginationQuery(query);
  const type = typeof (query as { type?: string }).type === "string" ? (query as { type?: string }).type : undefined;

  const where = type ? { type: type as "ENTRY" | "EXIT" | "ADJUSTMENT" } : {};

  const [items, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      include: {
        product: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const createStockMovement = async (
  input: {
    productId: string;
    type: "ENTRY" | "EXIT" | "ADJUSTMENT";
    quantity: number;
    reason: string;
  },
  userId: string,
) => {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
  });

  if (!product) {
    throw new AppError("Produto nao encontrado", 404);
  }

  const result = await prisma.$transaction(async (tx) => {
    let nextStock = product.stock;
    let movementQuantity = input.quantity;

    if (input.type === "ENTRY") {
      nextStock += input.quantity;
    }

    if (input.type === "EXIT") {
      if (input.quantity > product.stock) {
        throw new AppError("Nao ha estoque suficiente para esta saida");
      }
      nextStock -= input.quantity;
    }

    if (input.type === "ADJUSTMENT") {
      movementQuantity = input.quantity - product.stock;
      nextStock = input.quantity;
    }

    const updatedProduct = await tx.product.update({
      where: { id: input.productId },
      data: { stock: nextStock },
    });

    const movement = await tx.stockMovement.create({
      data: {
        productId: input.productId,
        userId,
        type: input.type,
        quantity: movementQuantity,
        reason:
          input.type === "ADJUSTMENT"
            ? `${input.reason} (estoque ajustado para ${input.quantity})`
            : input.reason,
      },
      include: {
        product: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return {
      movement,
      product: updatedProduct,
    };
  });

  await logActivity({
    userId,
    action: "STOCK_MOVEMENT",
    entity: "PRODUCT",
    entityId: input.productId,
    description: `Movimentacao ${input.type} registrada para ${product.name}`,
    metadata: {
      quantity: input.quantity,
      reason: input.reason,
    },
  });

  return result;
};
