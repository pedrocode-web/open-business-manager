import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  createStockMovementController,
  listStockController,
  listStockMovementsController,
} from "./stock.controller.js";
import { stockMovementSchema } from "./stock.schema.js";

export const stockRoutes = Router();

stockRoutes.use(authMiddleware);

stockRoutes.get("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), listStockController);
stockRoutes.get("/movements", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), listStockMovementsController);
stockRoutes.post("/movement", allowRoles("ADMIN", "MANAGER"), validateBody(stockMovementSchema), createStockMovementController);
