import { z } from "zod";

export const saleItemSchema = z.object({
  productId: z.string().min(1, "Selecione um produto"),
  quantity: z.coerce.number().int().positive("Quantidade invalida"),
});

export const createSaleSchema = z.object({
  customerId: z.string().min(1, "Selecione um cliente"),
  items: z.array(saleItemSchema).min(1, "Adicione ao menos um item"),
  discount: z.coerce.number().nonnegative("Desconto invalido").default(0),
  paymentMethod: z.enum(["CASH", "PIX", "CREDIT_CARD", "DEBIT_CARD", "BOLETO"]),
  status: z.enum(["PENDING", "PAID"]).default("PAID"),
  notes: z.string().optional().or(z.literal("")),
});
