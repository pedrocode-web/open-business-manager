import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { cancelSale, createSale, getSaleById, listSales } from "./sales.service.js";

export const listSalesController = asyncHandler(async (req, res) => {
  const data = await listSales(req.query);
  sendSuccess(res, data, "Vendas listadas com sucesso");
});

export const getSaleController = asyncHandler(async (req, res) => {
  const data = await getSaleById(String(req.params.id));
  sendSuccess(res, data, "Venda encontrada");
});

export const createSaleController = asyncHandler(async (req, res) => {
  const data = await createSale(req.body, req.user!.id);
  sendSuccess(res, data, "Venda criada com sucesso", 201);
});

export const cancelSaleController = asyncHandler(async (req, res) => {
  const data = await cancelSale(String(req.params.id), req.user!.id);
  sendSuccess(res, data, "Venda cancelada com sucesso");
});
