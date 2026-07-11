import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/api.js";

export const allowRoles =
  (...roles: Array<"ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER">) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError("Nao autenticado", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("Voce nao possui permissao para acessar este recurso", 403));
      return;
    }

    next();
  };
