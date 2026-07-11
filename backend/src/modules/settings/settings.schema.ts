import { z } from "zod";

export const settingsSchema = z.object({
  companyName: z.string().min(3, "Informe o nome da empresa"),
  document: z.string().min(14, "Informe um CNPJ valido"),
  email: z.email("Informe um e-mail valido"),
  phone: z.string().min(8, "Informe um telefone valido"),
  address: z.string().min(5, "Informe o endereco"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().min(2, "Informe o estado"),
  zipCode: z.string().min(8, "Informe o CEP"),
  theme: z.enum(["light", "dark", "system"]).default("light"),
  accentColor: z.string().min(3).default("teal"),
});
