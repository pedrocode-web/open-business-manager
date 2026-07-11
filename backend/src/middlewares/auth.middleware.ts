import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/api.js";
import { verifyToken } from "../utils/auth.js";

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    next(new AppError("Token nao informado", 401));
    return;
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new AppError("Token invalido ou expirado", 401));
  }
};
