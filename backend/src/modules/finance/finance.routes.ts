import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  createTransactionController,
  deleteTransactionController,
  listTransactionsController,
  payTransactionController,
  updateTransactionController,
} from "./finance.controller.js";
import { financeSchema, updateFinanceSchema } from "./finance.schema.js";

export const financeRoutes = Router();

financeRoutes.use(authMiddleware);

financeRoutes.get("/", allowRoles("ADMIN", "MANAGER", "VIEWER"), listTransactionsController);
financeRoutes.post("/", allowRoles("ADMIN", "MANAGER"), validateBody(financeSchema), createTransactionController);
financeRoutes.put("/:id", allowRoles("ADMIN", "MANAGER"), validateBody(updateFinanceSchema), updateTransactionController);
financeRoutes.delete("/:id", allowRoles("ADMIN", "MANAGER"), deleteTransactionController);
financeRoutes.put("/:id/pay", allowRoles("ADMIN", "MANAGER"), payTransactionController);
