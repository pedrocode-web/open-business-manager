import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import {
  customersReportController,
  financeReportController,
  productsReportController,
  salesReportController,
  stockReportController,
} from "./reports.controller.js";

export const reportRoutes = Router();

reportRoutes.use(authMiddleware);
reportRoutes.use(allowRoles("ADMIN", "MANAGER", "VIEWER"));

reportRoutes.get("/sales", salesReportController);
reportRoutes.get("/products", productsReportController);
reportRoutes.get("/finance", financeReportController);
reportRoutes.get("/stock", stockReportController);
reportRoutes.get("/customers", customersReportController);
