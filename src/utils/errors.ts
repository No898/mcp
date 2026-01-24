export class FreeloApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly response?: unknown
  ) {
    super(message);
    this.name = "FreeloApiError";
  }
}

export class AuthenticationError extends FreeloApiError {
  constructor(message: string = "Authentication failed", response?: unknown) {
    super(message, 401, response);
    this.name = "AuthenticationError";
  }
}

export class NotFoundError extends FreeloApiError {
  constructor(message: string = "Resource not found", response?: unknown) {
    super(message, 404, response);
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends FreeloApiError {
  public readonly retryAfter: number;

  constructor(
    message: string = "Rate limit exceeded",
    retryAfter: number = 60,
    response?: unknown
  ) {
    super(message, 429, response);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class ValidationError extends FreeloApiError {
  public readonly errors: Record<string, string[]>;

  constructor(
    message: string = "Validation failed",
    errors: Record<string, string[]> = {},
    response?: unknown
  ) {
    super(message, 422, response);
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export function isApiError(error: unknown): error is FreeloApiError {
  return error instanceof FreeloApiError;
}

export function isAuthenticationError(
  error: unknown
): error is AuthenticationError {
  return error instanceof AuthenticationError;
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

export function isRateLimitError(error: unknown): error is RateLimitError {
  return error instanceof RateLimitError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}
