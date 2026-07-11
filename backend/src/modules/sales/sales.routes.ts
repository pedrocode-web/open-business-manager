import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { cancelSaleController, createSaleController, getSaleController, listSalesController } from "./sales.controller.js";
import { createSaleSchema } from "./sales.schema.js";

export const saleRoutes = Router();

saleRoutes.use(authMiddleware);

saleRoutes.get("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), listSalesController);
saleRoutes.post("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE"), validateBody(createSaleSchema), createSaleController);
saleRoutes.get("/:id", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), getSaleController);
saleRoutes.put("/:id/cancel", allowRoles("ADMIN", "MANAGER"), cancelSaleController);
