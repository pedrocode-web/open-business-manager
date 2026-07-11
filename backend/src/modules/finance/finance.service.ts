import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";
import { applyPaidSaleEffects } from "../../utils/sales.js";

const syncOverdueTransactions = async () => {
  await prisma.financialTransaction.updateMany({
    where: {
      status: "PENDING",
      dueDate: {
        lt: new Date(),
      },
    },
    data: {
      status: "OVERDUE",
    },
  });
};

export const listTransactions = async (query: unknown) => {
  await syncOverdueTransactions();

  const { page, pageSize } = parsePaginationQuery(query);
  const type = typeof (query as { type?: string }).type === "string" ? (query as { type?: string }).type : undefined;
  const status = typeof (query as { status?: string }).status === "string" ? (query as { status?: string }).status : undefined;
  const dateFrom = typeof (query as { dateFrom?: string }).dateFrom === "string" ? new Date((query as { dateFrom?: string }).dateFrom as string) : undefined;
  const dateTo = typeof (query as { dateTo?: string }).dateTo === "string" ? new Date((query as { dateTo?: string }).dateTo as string) : undefined;

  const where = {
    ...(type ? { type: type as "INCOME" | "EXPENSE" } : {}),
    ...(status ? { status: status as "PENDING" | "PAID" | "OVERDUE" } : {}),
    ...(dateFrom || dateTo
      ? {
          dueDate: {
            ...(dateFrom ? { gte: dateFrom } : {}),
            ...(dateTo ? { lte: dateTo } : {}),
          },
        }
      : {}),
  };

  const [items, total, grouped] = await Promise.all([
    prisma.financialTransaction.findMany({
      where,
      include: {
        sale: {
          include: {
            customer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: [{ status: "desc" }, { dueDate: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.financialTransaction.count({ where }),
    prisma.financialTransaction.findMany({
      where,
      select: {
        amount: true,
        type: true,
        status: true,
      },
    }),
  ]);

  const summary = grouped.reduce(
    (acc, item) => {
      if (item.type === "INCOME") {
        acc.income += item.amount;
      } else {
        acc.expense += item.amount;
      }

      if (item.status === "OVERDUE") {
        acc.overdue += item.amount;
      }

      if (item.status === "PENDING") {
        acc.pending += item.amount;
      }

      if (item.status === "PAID") {
        acc.paid += item.amount;
      }

      return acc;
    },
    { income: 0, expense: 0, overdue: 0, pending: 0, paid: 0 },
  );

  return {
    items,
    meta: buildPaginationMeta(page, pageSize, total),
    summary: {
      ...summary,
      balance: summary.income - summary.expense,
    },
  };
};

export const createTransaction = async (
  input: {
    description: string;
    type: "INCOME" | "EXPENSE";
    category: string;
    amount: number;
    dueDate: Date;
    paymentDate?: Date;
    status: "PENDING" | "PAID" | "OVERDUE";
    notes?: string;
  },
  userId?: string,
) => {
  const transaction = await prisma.financialTransaction.create({
    data: input,
  });

  await logActivity({
    userId,
    action: "CREATE",
    entity: "FINANCIAL_TRANSACTION",
    entityId: transaction.id,
    description: `Lancamento financeiro ${transaction.description} criado`,
  });

  return transaction;
};

export const updateTransaction = async (
  id: string,
  input: Partial<{
    description: string;
    type: "INCOME" | "EXPENSE";
    category: string;
    amount: number;
    dueDate: Date;
    paymentDate?: Date;
    status: "PENDING" | "PAID" | "OVERDUE";
    notes?: string;
  }>,
  userId?: string,
) => {
  const transaction = await prisma.financialTransaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new AppError("Lancamento nao encontrado", 404);
  }

  if (transaction.saleId) {
    throw new AppError("Lancamentos gerados por vendas nao podem ser editados manualmente");
  }

  const updated = await prisma.financialTransaction.update({
    where: { id },
    data: input,
  });

  await logActivity({
    userId,
    action: "UPDATE",
    entity: "FINANCIAL_TRANSACTION",
    entityId: id,
    description: `Lancamento financeiro ${updated.description} atualizado`,
  });

  return updated;
};

export const deleteTransaction = async (id: string, userId?: string) => {
  const transaction = await prisma.financialTransaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new AppError("Lancamento nao encontrado", 404);
  }

  if (transaction.saleId) {
    throw new AppError("Lancamentos gerados por vendas nao podem ser removidos manualmente");
  }

  await prisma.financialTransaction.delete({
    where: { id },
  });

  await logActivity({
    userId,
    action: "DELETE",
    entity: "FINANCIAL_TRANSACTION",
    entityId: id,
    description: `Lancamento financeiro ${transaction.description} removido`,
  });
};

export const payTransaction = async (id: string, userId: string) => {
  const transaction = await prisma.financialTransaction.findUnique({
    where: { id },
    include: {
      sale: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!transaction) {
    throw new AppError("Lancamento nao encontrado", 404);
  }

  if (transaction.status === "PAID") {
    throw new AppError("Este lancamento ja esta pago");
  }

  const updatedTransaction = await prisma.$transaction(async (tx) => {
    if (transaction.sale && transaction.sale.status === "PENDING") {
      await applyPaidSaleEffects(tx, transaction.sale, userId);
      await tx.sale.update({
        where: { id: transaction.sale.id },
        data: {
          status: "PAID",
        },
      });
    }

    return tx.financialTransaction.update({
      where: { id },
      data: {
        status: "PAID",
        paymentDate: new Date(),
      },
      include: {
        sale: {
          include: {
            customer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
  });

  await logActivity({
    userId,
    action: "PAY",
    entity: "FINANCIAL_TRANSACTION",
    entityId: id,
    description: `Lancamento financeiro ${updatedTransaction.description} marcado como pago`,
  });

  return updatedTransaction;
};
