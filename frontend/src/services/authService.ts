// Authentication API calls; session cookies are sent and received automatically by api.ts.
import type {
  ApiSuccess,
  AuthUserData,
  LoginInput,
  RegisterInput,
  User,
} from "@techavenue/shared";
import { api } from "./api";

export async function register(payload: RegisterInput): Promise<User> {
  const response = await api.post<ApiSuccess<AuthUserData>>(
    "/auth/register",
    payload
  );
  return response.data.data.user;
}

export async function login(payload: LoginInput): Promise<User> {
  const response = await api.post<ApiSuccess<AuthUserData>>(
    "/auth/login",
    payload
  );
  return response.data.data.user;
}

export async function logout(): Promise<void> {
  await api.post<ApiSuccess<null>>("/auth/logout");
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await api.get<ApiSuccess<AuthUserData>>("/auth/me");
  return response.data.data.user;
}
