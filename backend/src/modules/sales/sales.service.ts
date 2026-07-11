import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";
import { applyPaidSaleEffects, revertPaidSaleEffects } from "../../utils/sales.js";

export const listSales = async (query: unknown) => {
  const { page, pageSize, search } = parsePaginationQuery(query);
  const status = typeof (query as { status?: string }).status === "string" ? (query as { status?: string }).status : undefined;
  const dateFrom = typeof (query as { dateFrom?: string }).dateFrom === "string" ? new Date((query as { dateFrom?: string }).dateFrom as string) : undefined;
  const dateTo = typeof (query as { dateTo?: string }).dateTo === "string" ? new Date((query as { dateTo?: string }).dateTo as string) : undefined;

  const where = {
    ...(status ? { status: status as "PENDING" | "PAID" | "CANCELLED" } : {}),
    ...(search
      ? {
          customer: {
            name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        }
      : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: dateFrom } : {}),
            ...(dateTo ? { lte: dateTo } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.sale.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const getSaleById = async (id: string) => {
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      customer: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      items: {
        include: {
          product: true,
        },
      },
      transaction: true,
    },
  });

  if (!sale) {
    throw new AppError("Venda nao encontrada", 404);
  }

  return sale;
};

export const createSale = async (
  input: {
    customerId: string;
    items: Array<{ productId: string; quantity: number }>;
    discount: number;
    paymentMethod: "CASH" | "PIX" | "CREDIT_CARD" | "DEBIT_CARD" | "BOLETO";
    status: "PENDING" | "PAID";
    notes?: string;
  },
  userId: string,
) => {
  const customer = await prisma.customer.findUnique({
    where: { id: input.customerId },
  });

  if (!customer) {
    throw new AppError("Cliente nao encontrado", 404);
  }

  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: {
      id: {
        in: productIds,
      },
    },
  });

  if (products.length !== productIds.length) {
    throw new AppError("Um ou mais produtos selecionados nao existem");
  }

  const productsMap = new Map(products.map((product) => [product.id, product]));

  let subtotal = 0;

  for (const item of input.items) {
    const product = productsMap.get(item.productId);

    if (!product) {
      throw new AppError("Produto nao encontrado", 404);
    }

    if (product.stock < item.quantity) {
      throw new AppError(`Estoque insuficiente para o produto ${product.name}`);
    }

    subtotal += product.salePrice * item.quantity;
  }

  if (input.discount > subtotal) {
    throw new AppError("O desconto nao pode ser maior que o subtotal");
  }

  const total = subtotal - input.discount;

  const sale = await prisma.$transaction(async (tx) => {
    const createdSale = await tx.sale.create({
      data: {
        customerId: input.customerId,
        userId,
        discount: input.discount,
        total,
        paymentMethod: input.paymentMethod,
        status: input.status,
        notes: input.notes,
        items: {
          create: input.items.map((item) => {
            const product = productsMap.get(item.productId)!;

            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: product.salePrice,
              total: product.salePrice * item.quantity,
            };
          }),
        },
      },
      include: {
        items: true,
      },
    });

    if (input.status === "PAID") {
      await applyPaidSaleEffects(tx, createdSale, userId);
    }

    await tx.financialTransaction.create({
      data: {
        saleId: createdSale.id,
        description: `Venda para ${customer.name}`,
        type: "INCOME",
        category: "Vendas",
        amount: total,
        dueDate: createdSale.createdAt,
        paymentDate: input.status === "PAID" ? createdSale.createdAt : null,
        status: input.status === "PAID" ? "PAID" : "PENDING",
        notes: input.notes,
      },
    });

    return tx.sale.findUniqueOrThrow({
      where: { id: createdSale.id },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
        transaction: true,
      },
    });
  });

  await logActivity({
    userId,
    action: "CREATE",
    entity: "SALE",
    entityId: sale.id,
    description: `Venda ${sale.id} registrada para ${customer.name}`,
    metadata: {
      total,
      status: input.status,
    },
  });

  return sale;
};

export const cancelSale = async (id: string, userId: string) => {
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      items: true,
      transaction: true,
    },
  });

  if (!sale) {
    throw new AppError("Venda nao encontrada", 404);
  }

  if (sale.status === "CANCELLED") {
    throw new AppError("Esta venda ja foi cancelada");
  }

  const updatedSale = await prisma.$transaction(async (tx) => {
    if (sale.status === "PAID") {
      await revertPaidSaleEffects(tx, sale, userId);
    }

    if (sale.transaction) {
      await tx.financialTransaction.delete({
        where: { id: sale.transaction.id },
      });
    }

    await tx.sale.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    return tx.sale.findUniqueOrThrow({
      where: { id },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  });

  await logActivity({
    userId,
    action: "CANCEL",
    entity: "SALE",
    entityId: id,
    description: `Venda ${id} cancelada`,
  });

  return updatedSale;
};
