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
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
