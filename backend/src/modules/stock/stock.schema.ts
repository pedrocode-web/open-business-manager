import { z } from "zod";

export const stockMovementSchema = z.object({
  productId: z.string().min(1, "Selecione um produto"),
  type: z.enum(["ENTRY", "EXIT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int().positive("Informe uma quantidade valida"),
  reason: z.string().min(3, "Informe o motivo da movimentacao"),
});
