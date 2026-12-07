import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env reliably regardless of whether server is launched from root or backend workspace
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const rawNodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = rawNodeEnv === "production";

const parsedPort = Number(process.env.PORT ?? 5000);
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000;

// Fail fast in production so the server never starts with a weak fallback signing secret
const jwtSecret = process.env.JWT_SECRET ?? (isProduction ? "" : "dev_local_secret_change_in_production");

if (isProduction && !jwtSecret) {
  throw new Error("JWT_SECRET environment variable must be set in production.");
}

export const env = {
  port,
  nodeEnv: rawNodeEnv,
  isProduction,
  jwtSecret,
} as const;
