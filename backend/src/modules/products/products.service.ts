import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";

export const listProducts = async (query: unknown) => {
  const { page, pageSize, search } = parsePaginationQuery(query);
  const status = typeof (query as { status?: string }).status === "string" ? (query as { status?: string }).status : undefined;
  const lowStock = (query as { lowStock?: string }).lowStock === "true";

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { sku: { contains: search, mode: "insensitive" as const } },
            { category: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status ? { status: status as "ACTIVE" | "INACTIVE" } : {}),
    ...(lowStock
      ? {
          stock: {
            lte: prisma.product.fields.minimumStock,
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: items.map((product) => ({
      ...product,
      stockStatus: product.stock === 0 ? "ZERADO" : product.stock <= product.minimumStock ? "BAIXO" : "NORMAL",
    })),
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      stockMovements: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      saleItems: {
        include: {
          sale: {
            select: {
              id: true,
              createdAt: true,
              status: true,
              customer: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { sale: { createdAt: "desc" } },
        take: 5,
      },
    },
  });

  if (!product) {
    throw new AppError("Produto nao encontrado", 404);
  }

  return {
    ...product,
    stockStatus: product.stock === 0 ? "ZERADO" : product.stock <= product.minimumStock ? "BAIXO" : "NORMAL",
  };
};

export const createProduct = async (
  input: {
    name: string;
    sku: string;
    category: string;
    description?: string;
    costPrice: number;
    salePrice: number;
    stock: number;
    minimumStock: number;
    status: "ACTIVE" | "INACTIVE";
  },
  actorId?: string,
) => {
  if (input.salePrice < input.costPrice) {
    throw new AppError("O preco de venda nao pode ser menor que o preco de custo");
  }

  const exists = await prisma.product.findUnique({
    where: { sku: input.sku },
  });

  if (exists) {
    throw new AppError("Ja existe um produto com este SKU");
  }

  const product = await prisma.product.create({
    data: input,
  });

  if (input.stock > 0 && actorId) {
    await prisma.stockMovement.create({
      data: {
        productId: product.id,
        userId: actorId,
        type: "ENTRY",
        quantity: input.stock,
        reason: "Estoque inicial",
      },
    });
  }

  await logActivity({
    userId: actorId,
    action: "CREATE",
    entity: "PRODUCT",
    entityId: product.id,
    description: `Produto ${product.name} cadastrado`,
  });

  return product;
};

export const updateProduct = async (
  id: string,
  input: Partial<{
    name: string;
    sku: string;
    category: string;
    description?: string;
    costPrice: number;
    salePrice: number;
    stock: number;
    minimumStock: number;
    status: "ACTIVE" | "INACTIVE";
  }>,
  actorId?: string,
) => {
  const current = await prisma.product.findUnique({ where: { id } });

  if (!current) {
    throw new AppError("Produto nao encontrado", 404);
  }

  if (input.sku && input.sku !== current.sku) {
    const existingSku = await prisma.product.findUnique({ where: { sku: input.sku } });

    if (existingSku) {
      throw new AppError("Ja existe um produto com este SKU");
    }
  }

  const nextCost = input.costPrice ?? current.costPrice;
  const nextSale = input.salePrice ?? current.salePrice;

  if (nextSale < nextCost) {
    throw new AppError("O preco de venda nao pode ser menor que o preco de custo");
  }

  const product = await prisma.product.update({
    where: { id },
    data: input,
  });

  await logActivity({
    userId: actorId,
    action: "UPDATE",
    entity: "PRODUCT",
    entityId: product.id,
    description: `Produto ${product.name} atualizado`,
  });

  return product;
};

export const deleteProduct = async (id: string, actorId?: string) => {
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    throw new AppError("Produto nao encontrado", 404);
  }

  await prisma.product.delete({ where: { id } });

  await logActivity({
    userId: actorId,
    action: "DELETE",
    entity: "PRODUCT",
    entityId: id,
    description: `Produto ${product.name} removido`,
  });
};
