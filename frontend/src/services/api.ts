import axios from "axios";

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

// Shared Axios instance sending HTTP-only session cookies and CSRF header with every /api request
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? "";
      // Failed sign-in or sign-up attempts should surface field/auth errors, not clear session globally
      const isPublicAuthAttempt =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/register");

      if (!isPublicAuthAttempt && onUnauthorized) {
        onUnauthorized();
      }
    }
    return Promise.reject(error);
  }
);
