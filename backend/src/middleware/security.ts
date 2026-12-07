import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const SAFE_HTTP_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const DEV_ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function extractOrigin(rawUrl: string): string | null {
  try {
    return new URL(rawUrl).origin;
  } catch {
    return null;
  }
}

/**
 * Attaches baseline HTTP security headers across all responses.
 */
export function securityHeaders(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self)"
  );
  next();
}

/**
 * Guards state-changing /api requests against cross-site request forgery
 * using Sec-Fetch-Site and Origin/Referer validation.
 */
export function enforceSameOrigin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (SAFE_HTTP_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const fetchSiteHeader = req.get("sec-fetch-site");
  if (fetchSiteHeader && fetchSiteHeader.toLowerCase() === "cross-site") {
    next(new AppError("Cross-site state-changing requests are not allowed.", 403));
    return;
  }

  const originHeader = req.get("origin");
  const refererHeader = req.get("referer");
  const sourceHeader = originHeader ?? refererHeader;

  if (!sourceHeader) {
    next();
    return;
  }

  const requestOrigin = extractOrigin(sourceHeader);
  const host = req.get("host");
  const serverOrigin = host ? `${req.protocol}://${host}` : null;

  const isAllowed =
    requestOrigin !== null &&
    ((serverOrigin !== null && requestOrigin === serverOrigin) ||
      (!env.isProduction && DEV_ALLOWED_ORIGINS.has(requestOrigin)));

  if (!isAllowed) {
    next(new AppError("Cross-origin state-changing requests are not allowed.", 403));
    return;
  }

  next();
}
