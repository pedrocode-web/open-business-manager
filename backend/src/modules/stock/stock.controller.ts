import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { createStockMovement, listStock, listStockMovements } from "./stock.service.js";

export const listStockController = asyncHandler(async (req, res) => {
  const data = await listStock(req.query);
  sendSuccess(res, data, "Estoque listado com sucesso");
});

export const listStockMovementsController = asyncHandler(async (req, res) => {
  const data = await listStockMovements(req.query);
  sendSuccess(res, data, "Movimentacoes listadas com sucesso");
});

export const createStockMovementController = asyncHandler(async (req, res) => {
  const data = await createStockMovement(req.body, req.user!.id);
  sendSuccess(res, data, "Movimentacao registrada com sucesso", 201);
});
