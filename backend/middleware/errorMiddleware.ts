import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/apiError';

interface MongooseLikeError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { message: string }>;
  path?: string;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `API endpoint not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: Error | ApiError | MongooseLikeError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors: Array<{ field: string; message: string }> = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === 'ValidationError' && 'errors' in err && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.entries(err.errors).map(([field, detail]) => ({
      field,
      message: detail.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format';
  } else if ('code' in err && err.code === 11000 && err.keyValue) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue)[0] ?? 'field';
    message = `A record with that ${duplicateField} already exists`;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  } else if (err.message === 'Origin not allowed by CORS policy') {
    statusCode = 403;
    message = err.message;
  }

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    timestamp: new Date().toISOString(),
    ...(env.isDevelopment && err.stack ? { stack: err.stack } : {}),
  });
}
