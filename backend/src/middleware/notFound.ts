// Catch-all Express middleware that forwards unmatched routes to the global error handler as HTTP 404.
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

// Converts unknown routes into a structured 404 AppError
export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}
