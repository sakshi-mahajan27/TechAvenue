import type { Request, Response, NextFunction } from "express";
import type { ApiError } from "@techavenue/shared";
import { AppError } from "../utils/AppError.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiError>,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
    return;
  }

  const message =
    err instanceof Error && process.env.NODE_ENV !== "production"
      ? err.message
      : "An unexpected server error occurred";

  res.status(500).json({
    success: false,
    message,
  });
}
