import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { allowRoles } from "../../middlewares/permissions.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import { getSettingsController, updateSettingsController } from "./settings.controller.js";
import { settingsSchema } from "./settings.schema.js";

export const settingsRoutes = Router();

settingsRoutes.use(authMiddleware);

settingsRoutes.get("/", allowRoles("ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"), getSettingsController);
settingsRoutes.put("/", allowRoles("ADMIN"), validateBody(settingsSchema), updateSettingsController);
