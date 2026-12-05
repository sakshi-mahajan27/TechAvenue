import axios from "axios";
import type { ApiError } from "@techavenue/shared";

export function getApiErrorMessage(
  error: unknown,
  fallback = "Unable to complete request. Please try again."
): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const serverMessage = error.response?.data?.message;
    if (serverMessage && serverMessage.trim().length > 0) {
      return serverMessage;
    }
    if (error.message && error.message.trim().length > 0) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
