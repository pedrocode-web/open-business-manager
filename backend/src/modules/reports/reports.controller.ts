import { asyncHandler, sendSuccess } from "../../utils/api.js";
import {
  getCustomersReport,
  getFinanceReport,
  getProductsReport,
  getSalesReport,
  getStockReport,
} from "./reports.service.js";

export const salesReportController = asyncHandler(async (req, res) => {
  const data = await getSalesReport(req.query);
  sendSuccess(res, data, "Relatorio de vendas gerado com sucesso");
});

export const productsReportController = asyncHandler(async (_req, res) => {
  const data = await getProductsReport();
  sendSuccess(res, data, "Relatorio de produtos gerado com sucesso");
});

export const financeReportController = asyncHandler(async (req, res) => {
  const data = await getFinanceReport(req.query);
  sendSuccess(res, data, "Relatorio financeiro gerado com sucesso");
});

export const stockReportController = asyncHandler(async (_req, res) => {
  const data = await getStockReport();
  sendSuccess(res, data, "Relatorio de estoque gerado com sucesso");
});

export const customersReportController = asyncHandler(async (_req, res) => {
  const data = await getCustomersReport();
  sendSuccess(res, data, "Relatorio de clientes gerado com sucesso");
});
