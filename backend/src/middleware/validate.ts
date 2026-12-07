import type { ZodError, ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

function formatZodErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

/**
 * Validates an untrusted payload with a Zod schema and throws a 400 AppError with per-field messages.
 */
export function parseWithSchema<T>(
  schema: ZodType<T>,
  payload: unknown,
  errorMessage = "Invalid request parameters"
): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new AppError(errorMessage, 400, formatZodErrors(result.error));
  }
  return result.data;
}
