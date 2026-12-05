import type { Request, Response } from "express";
import {
  loginSchema,
  registerSchema,
  type ApiSuccess,
  type AuthUserData,
} from "@techavenue/shared";
import { parseWithSchema } from "../middleware/validate.js";
import * as authService from "../services/authService.js";
import { AppError } from "../utils/AppError.js";

export async function register(
  req: Request,
  res: Response<ApiSuccess<AuthUserData>>
): Promise<void> {
  const input = parseWithSchema(
    registerSchema,
    req.body,
    "Please correct the registration fields"
  );
  const user = await authService.registerUser(input);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    data: { user },
  });
}

export async function login(
  req: Request,
  res: Response<ApiSuccess<AuthUserData>>
): Promise<void> {
  const input = parseWithSchema(
    loginSchema,
    req.body,
    "Please enter a valid email and password"
  );
  const { user, token } = await authService.loginUser(input);

  res.cookie(
    authService.AUTH_COOKIE_NAME,
    token,
    authService.getAuthCookieOptions()
  );

  res.status(200).json({
    success: true,
    message: "Signed in successfully.",
    data: { user },
  });
}

export function logout(
  _req: Request,
  res: Response<ApiSuccess<null>>
): void {
  res.clearCookie(
    authService.AUTH_COOKIE_NAME,
    authService.getClearCookieOptions()
  );

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
    data: null,
  });
}

export function me(
  req: Request,
  res: Response<ApiSuccess<AuthUserData>>
): void {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
}
