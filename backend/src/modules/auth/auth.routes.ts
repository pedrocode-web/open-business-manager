import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { loginController, meController } from "./auth.controller.js";
import { loginSchema } from "./auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/login", validateBody(loginSchema), loginController);
authRoutes.get("/me", authMiddleware, meController);
