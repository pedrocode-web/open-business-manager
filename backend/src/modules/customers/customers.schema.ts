import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(3, "Informe o nome do cliente"),
  email: z.email("Informe um e-mail valido").optional().or(z.literal("")),
  phone: z.string().min(8, "Informe um telefone valido").optional().or(z.literal("")),
  document: z.string().min(11, "Informe um CPF ou CNPJ valido"),
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  zipCode: z.string().optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export const updateCustomerSchema = customerSchema.partial();
