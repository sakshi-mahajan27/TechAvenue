import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import type { ApiSuccess, HealthData } from "@techavenue/shared";
import { env } from "./config/env.js";
import { notFoundHandler } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.get(
    "/api/health",
    (_req: Request, res: Response<ApiSuccess<HealthData>>) => {
      res.status(200).json({
        success: true,
        data: {
          status: "ok",
        },
      });
    }
  );

  // Reject unknown API routes before static asset/SPA fallback handling
  app.use("/api", notFoundHandler);

  if (env.isProduction) {
    const frontendDistPath = path.resolve(__dirname, "../../../frontend/dist");
    const indexHtmlPath = path.join(frontendDistPath, "index.html");

    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(frontendDistPath));

      app.use((req: Request, res: Response, next: NextFunction) => {
        if (req.method !== "GET" || path.extname(req.path)) {
          next();
          return;
        }
        res.sendFile(indexHtmlPath);
      });
    }
  }

  app.use(errorHandler);

  return app;
}
