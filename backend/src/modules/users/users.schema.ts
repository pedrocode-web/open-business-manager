import { z } from "zod";

export const userRoleSchema = z.enum(["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"]);
export const recordStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

export const createUserSchema = z.object({
  name: z.string().min(3, "Informe o nome completo"),
  email: z.email("Informe um e-mail valido"),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres"),
  role: userRoleSchema,
  status: recordStatusSchema.default("ACTIVE"),
});

export const updateUserSchema = createUserSchema.partial().extend({
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres").optional(),
});
