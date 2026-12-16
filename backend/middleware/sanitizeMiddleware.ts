import type { NextFunction, Request, Response } from 'express';
import { sanitizeNoSqlPayload } from '../utils/sanitize';

/**
 * Middleware that sanitizes incoming request payloads against NoSQL operator
 * injection (`$gt`, `$ne`, dotted field traversal) before route handlers execute.
 */
export function sanitizeRequestMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeNoSqlPayload(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeNoSqlPayload(req.params);
  }
  next();
}
