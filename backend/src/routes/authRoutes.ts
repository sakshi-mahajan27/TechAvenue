// Authentication routes: rate-limited register/login endpoints, logout, and session check.
import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const authRouter = Router();

// Cap registration & login bursts per IP to mitigate credential stuffing and spam accounts
const registerRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: "Too many registration attempts. Please try again later.",
});

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  message: "Too many sign-in attempts. Please wait a few minutes and try again.",
});

authRouter.post("/register", registerRateLimiter, authController.register);
authRouter.post("/login", loginRateLimiter, authController.login);
authRouter.post("/logout", authController.logout);
authRouter.get("/me", authenticate, authController.me);

export { authRouter };
