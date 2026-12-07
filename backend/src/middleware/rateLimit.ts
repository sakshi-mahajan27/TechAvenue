import type { NextFunction, Request, Response, RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  message: string;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_KEYS = 500;

function pruneExpiredBuckets(
  buckets: Map<string, RateLimitBucket>,
  now: number
): void {
  if (buckets.size <= MAX_TRACKED_KEYS) {
    return;
  }

  for (const [key, bucket] of buckets.entries()) {
    if (now >= bucket.resetAt) {
      buckets.delete(key);
    }
  }
}

/**
 * Creates a bounded in-memory fixed-window IP rate limiter returning HTTP 429 with Retry-After.
 */
export function createRateLimiter({
  windowMs,
  maxRequests,
  message,
}: RateLimiterOptions): RequestHandler {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    pruneExpiredBuckets(buckets, now);

    const clientKey = req.ip || req.socket.remoteAddress || "unknown";
    const existing = buckets.get(clientKey);

    if (!existing || now >= existing.resetAt) {
      const resetAt = now + windowMs;
      buckets.set(clientKey, { count: 1, resetAt });
      res.setHeader("RateLimit-Limit", String(maxRequests));
      res.setHeader("RateLimit-Remaining", String(Math.max(0, maxRequests - 1)));
      res.setHeader("RateLimit-Reset", String(Math.ceil(resetAt / 1000)));
      next();
      return;
    }

    existing.count += 1;
    const remaining = Math.max(0, maxRequests - existing.count);
    res.setHeader("RateLimit-Limit", String(maxRequests));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(existing.resetAt / 1000)));

    if (existing.count > maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      res.setHeader("Retry-After", String(retryAfterSeconds));
      next(new AppError(message, 429));
      return;
    }

    next();
  };
}
