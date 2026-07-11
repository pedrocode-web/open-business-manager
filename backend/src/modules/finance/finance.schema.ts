import { z } from "zod";

export const financeSchema = z.object({
  description: z.string().min(3, "Informe a descricao"),
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(2, "Informe a categoria"),
  amount: z.coerce.number().positive("Valor invalido"),
  dueDate: z.coerce.date(),
  paymentDate: z.coerce.date().optional(),
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).default("PENDING"),
  notes: z.string().optional().or(z.literal("")),
});

export const updateFinanceSchema = financeSchema.partial();
