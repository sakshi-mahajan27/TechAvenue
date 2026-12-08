// Authentication routes: rate-limited register/login endpoints, logout, and session check.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";

const authRouter = Router();

// Shared IP rate limiter for login and registration attempts
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

authRouter.post("/register", authRateLimiter, authController.register);
authRouter.post("/login", authRateLimiter, authController.login);
authRouter.post("/logout", authController.logout);
authRouter.get("/me", authenticate, authController.me);

export { authRouter };
