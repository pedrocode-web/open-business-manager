import type { Prisma } from "@prisma/client";
import { AppError } from "./api.js";

type SaleWithItems = {
  id: string;
  customerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
};

export const applyPaidSaleEffects = async (
  tx: Prisma.TransactionClient,
  sale: SaleWithItems,
  userId: string,
) => {
  for (const item of sale.items) {
    const product = await tx.product.findUnique({
      where: { id: item.productId },
    });

    if (!product) {
      throw new AppError("Produto nao encontrado durante a baixa de estoque", 404);
    }

    if (product.stock < item.quantity) {
      throw new AppError(`Estoque insuficiente para o produto ${product.name}`);
    }

    await tx.product.update({
      where: { id: item.productId },
      data: {
        stock: {
          decrement: item.quantity,
        },
      },
    });

    await tx.stockMovement.create({
      data: {
        productId: item.productId,
        userId,
        type: "EXIT",
        quantity: item.quantity,
        reason: `Baixa automatica da venda ${sale.id}`,
      },
    });
  }
};

export const revertPaidSaleEffects = async (
  tx: Prisma.TransactionClient,
  sale: SaleWithItems,
  userId: string,
) => {
  for (const item of sale.items) {
    await tx.product.update({
      where: { id: item.productId },
      data: {
        stock: {
          increment: item.quantity,
        },
      },
    });

    await tx.stockMovement.create({
      data: {
        productId: item.productId,
        userId,
        type: "ENTRY",
        quantity: item.quantity,
        reason: `Devolucao automatica da venda cancelada ${sale.id}`,
      },
    });
  }
};
