/**
 * Custom error class that carries an HTTP status code.
 * Throw this anywhere in the service/controller layer — the global
 * error handler will catch it and format the response automatically.
 *
 * Usage:
 *   throw new AppError('Todo not found', 404);
 *   throw new AppError('Title is required', 400);
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500) {
    super(message);

    this.statusCode = statusCode;
    // Operational errors are expected (validation, not found, etc.)
    // vs programmer errors (unhandled promises, bugs) — useful for monitoring
    this.isOperational = statusCode < 500;

    // Maintain proper stack trace in V8
    Error.captureStackTrace(this, this.constructor);

    Object.setPrototypeOf(this, AppError.prototype);
  }
}
