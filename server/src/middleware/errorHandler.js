import { ZodError } from 'zod';
import { env } from '../config/env.js';

/**
 * Small helper for operational errors with explicit HTTP status codes.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Express global error-handling middleware.
 * Never leaks raw stack traces or sensitive keys to clients.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Please check your input and try again.',
      code: 'VALIDATION_ERROR',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON request payload.',
      code: 'INVALID_JSON',
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
  }

  if (!env.isProduction) {
    console.error('[PhishBuster Server Error]:', err?.message || err);
  } else {
    console.error('[PhishBuster Server Error]:', err?.name || 'UnhandledError');
  }

  return res.status(500).json({
    error: 'Something went wrong while processing your request.',
    code: 'INTERNAL_ERROR',
  });
}
