import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export const asyncHandler =
  <TRequest extends Request = Request>(
    handler: (req: TRequest, res: Response, next: NextFunction) => Promise<void>,
  ) =>
  (req: TRequest, res: Response, next: NextFunction) => {
    handler(req, res, next).catch(next);
  };

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = "Operacao realizada com sucesso",
  statusCode = 200,
) => {
  res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};
