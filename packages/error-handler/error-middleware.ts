import { Request, Response, NextFunction } from 'express';
import { AppError, isOperationalError } from './app-error.js';

export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const isAppError = err instanceof AppError;
  const isOperational = isOperationalError(err);

  const statusCode = isAppError ? err.statusCode : 500;

  if (process.env.NODE_ENV !== 'test') {
    console.error({
      method: req.method,
      path: req.originalUrl,
      statusCode,
      isOperational,
      message: err instanceof Error ? err.message : String(err),
      ...(err instanceof Error && !isOperational && { stack: err.stack }),
    });
  }

  if (isAppError) {
    return res.status(statusCode).json(err.toJSON());
  }

  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}
