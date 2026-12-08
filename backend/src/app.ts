import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import type { ApiSuccess } from "@techavenue/shared";
import { env } from "./config/env.js";
import {
  loadOrdersFromFile,
  loadProductsIntoMemory,
  loadUsersFromFile,
} from "./store/memoryStore.js";
import { authRouter } from "./routes/authRoutes.js";
import { orderRouter } from "./routes/orderRoutes.js";
import { productRouter } from "./routes/productRoutes.js";
import { notFoundHandler } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { csrfProtection } from "./middleware/security.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Configures the Express application: security middleware, API routes,
 * static frontend serving in production, and centralized error handling.
 */
export function createApp(): Express {
  const app = express();

  if (env.isProduction) {
    // Trust first reverse-proxy hop so req.ip and req.protocol reflect HTTPS client requests
    app.set("trust proxy", 1);
  }

  loadProductsIntoMemory();
  loadUsersFromFile();
  loadOrdersFromFile();

  // Apply standard HTTP security headers; CSP disabled to permit external product images and inline theme script
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use("/api", csrfProtection);

  app.get(
    "/api/health",
    (_req: Request, res: Response<ApiSuccess<{ status: string }>>) => {
      res.status(200).json({
        success: true,
        data: { status: "ok" },
      });
    }
  );

  app.use("/api/auth", authRouter);
  app.use("/api/orders", orderRouter);
  app.use("/api/products", productRouter);

  // Reject unknown API routes before static asset/SPA fallback handling
  app.use("/api", notFoundHandler);

  if (env.isProduction) {
    const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
    const indexHtmlPath = path.join(frontendDistPath, "index.html");

    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(frontendDistPath));

      // Serve SPA entry only for extensionless GET navigation paths; let missing asset extensions 404
      app.use((req: Request, res: Response, next: NextFunction) => {
        if (req.method !== "GET" || path.extname(req.path)) {
          next();
          return;
        }
        res.sendFile(indexHtmlPath);
      });

      app.use(notFoundHandler);
    }
  }

  app.use(errorHandler);

  return app;
}
