import { asyncHandler, sendSuccess } from "../../utils/api.js";
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  listCustomers,
  updateCustomer,
} from "./customers.service.js";

export const listCustomersController = asyncHandler(async (req, res) => {
  const data = await listCustomers(req.query);
  sendSuccess(res, data, "Clientes listados com sucesso");
});

export const getCustomerController = asyncHandler(async (req, res) => {
  const data = await getCustomerById(String(req.params.id));
  sendSuccess(res, data, "Cliente encontrado");
});

export const createCustomerController = asyncHandler(async (req, res) => {
  const data = await createCustomer(req.body, req.user?.id);
  sendSuccess(res, data, "Cliente criado com sucesso", 201);
});

export const updateCustomerController = asyncHandler(async (req, res) => {
  const data = await updateCustomer(String(req.params.id), req.body, req.user?.id);
  sendSuccess(res, data, "Cliente atualizado com sucesso");
});

export const deleteCustomerController = asyncHandler(async (req, res) => {
  await deleteCustomer(String(req.params.id), req.user?.id);
  sendSuccess(res, {}, "Cliente removido com sucesso");
});
