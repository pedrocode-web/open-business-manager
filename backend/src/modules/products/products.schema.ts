import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto"),
  sku: z.string().min(3, "Informe um SKU valido"),
  category: z.string().min(2, "Informe a categoria"),
  description: z.string().optional().or(z.literal("")),
  costPrice: z.coerce.number().nonnegative("Preco de custo invalido"),
  salePrice: z.coerce.number().positive("Preco de venda invalido"),
  stock: z.coerce.number().int().nonnegative("Estoque invalido"),
  minimumStock: z.coerce.number().int().nonnegative("Estoque minimo invalido"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export const updateProductSchema = productSchema.partial();
