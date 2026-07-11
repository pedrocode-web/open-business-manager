import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { getCurrentUser, login } from "./auth.service.js";

export const loginController = asyncHandler(async (req, res) => {
  const data = await login(req.body.email, req.body.password);
  sendSuccess(res, data, "Login realizado com sucesso");
});

export const meController = asyncHandler(async (req, res) => {
  const data = await getCurrentUser(req.user!.id);
  sendSuccess(res, data, "Usuario autenticado");
});
