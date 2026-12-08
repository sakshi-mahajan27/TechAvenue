import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

const SAFE_HTTP_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Protects cookie-authenticated state-changing endpoints against CSRF by requiring
 * a custom request header that cross-site HTML forms cannot attach and browsers
 * block cross-origin scripts from sending when CORS is disabled.
 */
export function csrfProtection(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (SAFE_HTTP_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  if (req.get("x-requested-with")?.toLowerCase() !== "xmlhttprequest") {
    next(new AppError("Missing required request header.", 403));
    return;
  }

  next();
}
