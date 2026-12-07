/**
 * Operational HTTP error carrying a status code and optional validation field map.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Record<string, string>;

  constructor(
    message: string,
    statusCode = 500,
    errors?: Record<string, string>
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
    // Restore prototype chain so `err instanceof AppError` works reliably after TS compilation
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
