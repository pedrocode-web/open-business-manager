import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  createCustomerController,
  deleteCustomerController,
  getCustomerController,
  listCustomersController,
  updateCustomerController,
} from "./customers.controller.js";
import { customerSchema, updateCustomerSchema } from "./customers.schema.js";

export const customerRoutes = Router();

customerRoutes.use(authMiddleware);

customerRoutes.get("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), listCustomersController);
customerRoutes.post("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE"), validateBody(customerSchema), createCustomerController);
customerRoutes.get("/:id", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), getCustomerController);
customerRoutes.put("/:id", allowRoles("ADMIN", "MANAGER", "EMPLOYEE"), validateBody(updateCustomerSchema), updateCustomerController);
customerRoutes.delete("/:id", allowRoles("ADMIN", "MANAGER"), deleteCustomerController);
