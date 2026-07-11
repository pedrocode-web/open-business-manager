import { prisma } from "../../lib/prisma.js";

const parseRange = (query: unknown) => {
  const dateFrom = typeof (query as { dateFrom?: string }).dateFrom === "string" ? new Date((query as { dateFrom?: string }).dateFrom as string) : undefined;
  const dateTo = typeof (query as { dateTo?: string }).dateTo === "string" ? new Date((query as { dateTo?: string }).dateTo as string) : undefined;

  return { dateFrom, dateTo };
};

export const getSalesReport = async (query: unknown) => {
  const { dateFrom, dateTo } = parseRange(query);

  const where = dateFrom || dateTo
    ? {
        createdAt: {
          ...(dateFrom ? { gte: dateFrom } : {}),
          ...(dateTo ? { lte: dateTo } : {}),
        },
      }
    : {};

  const items = await prisma.sale.findMany({
    where,
    include: {
      customer: {
        select: {
          name: true,
        },
      },
      user: {
        select: {
          name: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const summary = items.reduce(
    (acc, sale) => {
      acc.total += sale.total;
      acc.count += 1;
      if (sale.status === "PAID") {
        acc.paid += sale.total;
      }
      if (sale.status === "PENDING") {
        acc.pending += sale.total;
      }
      if (sale.status === "CANCELLED") {
        acc.cancelled += sale.total;
      }
      return acc;
    },
    { total: 0, count: 0, paid: 0, pending: 0, cancelled: 0 },
  );

  return { items, summary };
};

export const getProductsReport = async () => {
  const products = await prisma.product.findMany({
    include: {
      saleItems: true,
    },
    orderBy: { stock: "asc" },
  });

  const items = products.map((product) => {
    const sold = product.saleItems.reduce((acc, item) => acc + item.quantity, 0);
    return {
      ...product,
      sold,
      stockStatus: product.stock === 0 ? "ZERADO" : product.stock <= product.minimumStock ? "BAIXO" : "NORMAL",
    };
  });

  const summary = {
    totalProducts: products.length,
    lowStock: items.filter((item) => item.stock <= item.minimumStock).length,
    inventoryValue: products.reduce((acc, item) => acc + item.costPrice * item.stock, 0),
  };

  return { items, summary };
};

export const getFinanceReport = async (query: unknown) => {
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

  const { dateFrom, dateTo } = parseRange(query);
  const where = dateFrom || dateTo
    ? {
        dueDate: {
          ...(dateFrom ? { gte: dateFrom } : {}),
          ...(dateTo ? { lte: dateTo } : {}),
        },
      }
    : {};

  const items = await prisma.financialTransaction.findMany({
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
    orderBy: { dueDate: "asc" },
  });

  const summary = items.reduce(
    (acc, item) => {
      if (item.type === "INCOME") {
        acc.income += item.amount;
      } else {
        acc.expense += item.amount;
      }
      if (item.status === "OVERDUE") {
        acc.overdue += item.amount;
      }
      return acc;
    },
    { income: 0, expense: 0, overdue: 0 },
  );

  return {
    items,
    summary: {
      ...summary,
      balance: summary.income - summary.expense,
    },
  };
};

export const getStockReport = async () => {
  const products = await prisma.product.findMany({
    include: {
      stockMovements: {
        include: {
          user: {
            select: {
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: [{ stock: "asc" }, { name: "asc" }],
  });

  const items = products.map((product) => ({
    ...product,
    stockStatus: product.stock === 0 ? "ZERADO" : product.stock <= product.minimumStock ? "BAIXO" : "NORMAL",
  }));

  return {
    items,
    summary: {
      lowStock: items.filter((item) => item.stock <= item.minimumStock).length,
      zeroStock: items.filter((item) => item.stock === 0).length,
      totalUnits: items.reduce((acc, item) => acc + item.stock, 0),
    },
  };
};

export const getCustomersReport = async () => {
  const items = await prisma.customer.findMany({
    include: {
      _count: {
        select: {
          sales: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    items,
    summary: {
      totalCustomers: items.length,
      activeCustomers: items.filter((customer) => customer.status === "ACTIVE").length,
      inactiveCustomers: items.filter((customer) => customer.status === "INACTIVE").length,
    },
  };
};
