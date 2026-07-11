import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { createUser, deactivateUser, getUserById, listUsers, updateUser } from "./users.service.js";

export const listUsersController = asyncHandler(async (req, res) => {
  const data = await listUsers(req.query);
  sendSuccess(res, data, "Usuarios listados com sucesso");
});

export const getUserController = asyncHandler(async (req, res) => {
  const data = await getUserById(String(req.params.id));
  sendSuccess(res, data, "Usuario encontrado");
});

export const createUserController = asyncHandler(async (req, res) => {
  const data = await createUser(req.body, req.user?.id);
  sendSuccess(res, data, "Usuario criado com sucesso", 201);
});

export const updateUserController = asyncHandler(async (req, res) => {
  const data = await updateUser(String(req.params.id), req.body, req.user?.id);
  sendSuccess(res, data, "Usuario atualizado com sucesso");
});

export const deleteUserController = asyncHandler(async (req, res) => {
  const data = await deactivateUser(String(req.params.id), req.user!.id);
  sendSuccess(res, data, "Usuario desativado com sucesso");
});
