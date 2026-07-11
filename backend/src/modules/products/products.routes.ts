import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  createProductController,
  deleteProductController,
  getProductController,
  listProductsController,
  updateProductController,
} from "./products.controller.js";
import { productSchema, updateProductSchema } from "./products.schema.js";

export const productRoutes = Router();

productRoutes.use(authMiddleware);

productRoutes.get("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), listProductsController);
productRoutes.post("/", allowRoles("ADMIN", "MANAGER"), validateBody(productSchema), createProductController);
productRoutes.get("/:id", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), getProductController);
productRoutes.put("/:id", allowRoles("ADMIN", "MANAGER"), validateBody(updateProductSchema), updateProductController);
productRoutes.delete("/:id", allowRoles("ADMIN", "MANAGER"), deleteProductController);
