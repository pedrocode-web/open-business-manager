import { asyncHandler, sendSuccess } from "../../utils/api.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  payTransaction,
  updateTransaction,
} from "./finance.service.js";

export const listTransactionsController = asyncHandler(async (req, res) => {
  const data = await listTransactions(req.query);
  sendSuccess(res, data, "Lancamentos listados com sucesso");
});

export const createTransactionController = asyncHandler(async (req, res) => {
  const data = await createTransaction(req.body, req.user?.id);
  sendSuccess(res, data, "Lancamento criado com sucesso", 201);
});

export const updateTransactionController = asyncHandler(async (req, res) => {
  const data = await updateTransaction(String(req.params.id), req.body, req.user?.id);
  sendSuccess(res, data, "Lancamento atualizado com sucesso");
});

export const deleteTransactionController = asyncHandler(async (req, res) => {
  await deleteTransaction(String(req.params.id), req.user?.id);
  sendSuccess(res, {}, "Lancamento removido com sucesso");
});

export const payTransactionController = asyncHandler(async (req, res) => {
  const data = await payTransaction(String(req.params.id), req.user!.id);
  sendSuccess(res, data, "Lancamento marcado como pago");
});
