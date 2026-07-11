import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  createUserController,
  deleteUserController,
  getUserController,
  listUsersController,
  updateUserController,
} from "./users.controller.js";
import { createUserSchema, updateUserSchema } from "./users.schema.js";

export const userRoutes = Router();

userRoutes.use(authMiddleware);
userRoutes.use(allowRoles("ADMIN"));

userRoutes.get("/", listUsersController);
userRoutes.post("/", validateBody(createUserSchema), createUserController);
userRoutes.get("/:id", getUserController);
userRoutes.put("/:id", validateBody(updateUserSchema), updateUserController);
userRoutes.delete("/:id", deleteUserController);
