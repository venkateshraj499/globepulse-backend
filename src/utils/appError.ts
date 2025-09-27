export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(options: { message: string; statusCode?: number; code?: string; details?: Record<string, unknown> }) {
    super(options.message);
    this.name = 'AppError';
    this.statusCode = options.statusCode ?? 500;
    this.code = options.code ?? 'internal_error';
    this.details = options.details;
    Error.captureStackTrace(this, this.constructor);
  }
}
