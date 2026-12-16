import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware';
import { sanitizeRequestMiddleware } from './middleware/sanitizeMiddleware';
import apiV1Router from './routes/index';

export function isAllowedOrigin(origin: string | undefined, req: Request): boolean {
  if (!origin) {
    return true;
  }

  const normalizedOrigin = origin.replace(/\/+$/, '');
  if (env.corsAllowedOrigins.includes(normalizedOrigin)) {
    return true;
  }

  try {
    const parsedOrigin = new URL(normalizedOrigin);
    const forwardedHost = req.headers['x-forwarded-host'];
    const rawHost = Array.isArray(forwardedHost)
      ? forwardedHost[0]
      : forwardedHost || req.headers.host;
    if (rawHost && parsedOrigin.host === rawHost.split(',')[0].trim()) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function createExpressApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      frameguard: false,
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      if (isAllowedOrigin(origin, req)) {
        callback(null, { origin: true, credentials: true });
      } else {
        callback(new Error('Origin not allowed by CORS policy'));
      }
    })
  );

  if (env.isDevelopment) {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));
  app.use(cookieParser());

  app.use(sanitizeRequestMiddleware);

  const apiRateLimiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      statusCode: 429,
      message: 'Too many requests from this IP address. Please try again shortly.',
      errors: [],
    },
  });

  app.use('/api', apiRateLimiter);

  // Mount versioned REST API routes at both /api/v1 and /api so neither path ever 404s
  app.use('/api/v1', apiV1Router);
  app.use('/api', apiV1Router);

  // Handle unmatched API endpoints cleanly without intercepting SPA routes
  app.use('/api', notFoundHandler);

  // Centralized error response middleware
  app.use(errorHandler);

  return app;
}

export default createExpressApp;
