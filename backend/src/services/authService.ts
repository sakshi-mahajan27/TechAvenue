import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { CookieOptions } from "express";
import type { LoginInput, RegisterInput, User } from "@techavenue/shared";
import { env } from "../config/env.js";
import {
  createUserInMemory,
  findUserByEmailInMemory,
  normalizeEmail,
  sanitizeUser,
} from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";
import { generateId } from "../utils/generateId.js";

export const AUTH_COOKIE_NAME = "auth_token";
const BCRYPT_SALT_ROUNDS = 10;
const TOKEN_EXPIRY_SECONDS = 24 * 60 * 60;

export interface JwtTokenPayload {
  sub: string;
}

// Restrict cookie access to HTTP requests and enable Secure flag under production HTTPS
export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_EXPIRY_SECONDS * 1000,
  };
}

export function getClearCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
  };
}

/**
 * Creates a new user with a salted bcrypt password hash and returns the sanitized profile.
 */
export async function registerUser(input: RegisterInput): Promise<User> {
  const normalizedEmail = normalizeEmail(input.email);
  const existing = findUserByEmailInMemory(normalizedEmail);

  if (existing) {
    throw new AppError(
      "An account with this email address already exists.",
      409,
      { email: "This email address is already registered" }
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const storedUser = createUserInMemory({
    id: generateId(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  return sanitizeUser(storedUser);
}

/**
 * Authenticates credentials against stored bcrypt hashes and issues a 24-hour signed JWT.
 */
export async function loginUser(
  input: LoginInput
): Promise<{ user: User; token: string }> {
  const normalizedEmail = normalizeEmail(input.email);
  const storedUser = findUserByEmailInMemory(normalizedEmail);

  if (!storedUser) {
    throw new AppError("Invalid email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    storedUser.passwordHash
  );

  if (!passwordMatches) {
    throw new AppError("Invalid email or password.", 401);
  }

  const payload: JwtTokenPayload = { sub: storedUser.id };
  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: TOKEN_EXPIRY_SECONDS,
  });

  return {
    user: sanitizeUser(storedUser),
    token,
  };
}
