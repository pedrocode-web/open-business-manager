import { prisma } from "../../lib/prisma.js";

export const getDashboardData = async () => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 6);

  await prisma.financialTransaction.updateMany({
    where: {
      status: "PENDING",
      dueDate: {
        lt: now,
      },
    },
    data: {
      status: "OVERDUE",
    },
  });

  const [
    totalCustomers,
    totalProducts,
    lowStockProducts,
    monthlySales,
    totalRevenue,
    pendingTransactions,
    activeUsers,
    recentActivities,
    paidSales,
    salesLast7Days,
    monthlyRevenue,
    topProducts,
    financialStatus,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.product.count(),
    prisma.product.findMany(),
    prisma.sale.count({
      where: {
        createdAt: {
          gte: monthStart,
        },
        status: {
          not: "CANCELLED",
        },
      },
    }),
    prisma.sale.aggregate({
      _sum: {
        total: true,
      },
      where: {
        status: "PAID",
      },
    }),
    prisma.financialTransaction.count({
      where: {
        status: {
          in: ["PENDING", "OVERDUE"],
        },
      },
    }),
    prisma.user.count({
      where: {
        status: "ACTIVE",
      },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.sale.findMany({
      where: {
        status: "PAID",
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    }),
    prisma.sale.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
        status: {
          not: "CANCELLED",
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
    }),
    prisma.sale.findMany({
      where: {
        status: "PAID",
      },
      select: {
        total: true,
        createdAt: true,
      },
    }),
    prisma.saleItem.groupBy({
      by: ["productId"],
      _sum: {
        quantity: true,
        total: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 5,
    }),
    prisma.financialTransaction.groupBy({
      by: ["status"],
      _sum: {
        amount: true,
      },
    }),
  ]);

  const estimatedProfit = paidSales.reduce((acc, sale) => {
    const itemsProfit = sale.items.reduce((itemAcc, item) => {
      return itemAcc + (item.unitPrice - item.product.costPrice) * item.quantity;
    }, 0);

    return acc + itemsProfit - sale.discount;
  }, 0);

  const salesByDate = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sevenDaysAgo);
    date.setDate(sevenDaysAgo.getDate() + index);
    const dateKey = date.toISOString().slice(0, 10);
    const daySales = salesLast7Days.filter((sale) => sale.createdAt.toISOString().slice(0, 10) === dateKey);

    return {
      date: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      vendas: daySales.length,
      receita: daySales.reduce((acc, sale) => acc + sale.total, 0),
    };
  });

  const revenueByMonth = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
    const monthSales = monthlyRevenue.filter(
      (sale) => `${sale.createdAt.getFullYear()}-${sale.createdAt.getMonth()}` === monthKey,
    );

    return {
      month: date.toLocaleDateString("pt-BR", { month: "short" }),
      receita: monthSales.reduce((acc, sale) => acc + sale.total, 0),
    };
  });

  const topProductsWithNames = await Promise.all(
    topProducts.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { name: true },
      });

      return {
        name: product?.name ?? "Produto removido",
        quantidade: item._sum.quantity ?? 0,
        receita: item._sum.total ?? 0,
      };
    }),
  );

  return {
    stats: {
      totalCustomers,
      totalProducts,
      lowStockProducts: lowStockProducts.filter((product) => product.stock <= product.minimumStock).length,
      monthlySales,
      totalRevenue: totalRevenue._sum.total ?? 0,
      pendingTransactions,
      estimatedProfit,
      activeUsers,
    },
    charts: {
      salesLast7Days: salesByDate,
      monthlyRevenue: revenueByMonth,
      topProducts: topProductsWithNames,
      financialStatus: financialStatus.map((item) => ({
        status: item.status,
        total: item._sum.amount ?? 0,
      })),
    },
    recentActivities,
  };
};
