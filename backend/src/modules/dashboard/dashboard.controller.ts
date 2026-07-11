import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { getDashboardData } from "./dashboard.service.js";

export const dashboardController = asyncHandler(async (_req, res) => {
  const data = await getDashboardData();
  sendSuccess(res, data, "Dashboard carregado com sucesso");
});
