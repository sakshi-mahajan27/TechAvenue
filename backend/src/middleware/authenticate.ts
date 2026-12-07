import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import {
  AUTH_COOKIE_NAME,
  getClearCookieOptions,
} from "../services/authService.js";
import { findUserByIdInMemory, sanitizeUser } from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";

/**
 * Verifies the HTTP-only JWT session cookie and attaches the active user to req.user.
 * Clears the cookie if the token is invalid or the user record no longer exists (e.g. after restart).
 */
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const rawToken: unknown = req.cookies?.[AUTH_COOKIE_NAME];

  if (typeof rawToken !== "string" || rawToken.trim().length === 0) {
    next(new AppError("Authentication required. Please sign in.", 401));
    return;
  }

  try {
    const decoded = jwt.verify(rawToken, env.jwtSecret);
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.sub !== "string" ||
      decoded.sub.trim().length === 0
    ) {
      res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
      next(new AppError("Invalid session token. Please sign in again.", 401));
      return;
    }

    const storedUser = findUserByIdInMemory(decoded.sub);
    if (!storedUser) {
      res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
      next(
        new AppError(
          "Your session is no longer valid. Please sign in again.",
          401
        )
      );
      return;
    }

    req.user = sanitizeUser(storedUser);
    next();
  } catch {
    res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
    next(new AppError("Session expired or invalid. Please sign in again.", 401));
  }
}
