import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

export interface AppEnvConfig {
  nodeEnv: 'development' | 'test' | 'production';
  isProduction: boolean;
  isDevelopment: boolean;
  port: number;
  appUrl: string;
  mongodbUri: string;
  mongodbDbName: string;
  jwtSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  bcryptSaltRounds: number;
  corsAllowedOrigins: string[];
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

export function parsePort(rawPort: string | undefined, fallback = 3000): number {
  if (!rawPort) return fallback;
  const parsed = Number.parseInt(rawPort, 10);
  if (!Number.isInteger(parsed) || parsed < 1024 || parsed > 65535) {
    return fallback;
  }
  return parsed;
}

export function parsePositiveInt(
  rawValue: string | undefined,
  fallback: number,
  minAllowed = 1
): number {
  if (!rawValue) return fallback;
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isInteger(parsed) || parsed < minAllowed) {
    return fallback;
  }
  return parsed;
}

export function resolveMongoUri(
  rawUri: string | undefined,
  fallback = 'mongodb://localhost:27017'
): string {
  const trimmed = rawUri?.trim();
  if (!trimmed) {
    return fallback;
  }
  if (/^mongodb(\+srv)?:\/\/[a-zA-Z0-9._-]+/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function resolveMongoDbName(
  rawDbName: string | undefined,
  rawMongoUri: string | undefined,
  fallback = 'medicore_hms'
): string {
  const trimmed = rawDbName?.trim();
  if (!trimmed) {
    return fallback;
  }
  // If rawMongoUri was an invalid placeholder string, ignore placeholder db names as well
  if (rawMongoUri && !/^mongodb(\+srv)?:\/\//i.test(rawMongoUri.trim())) {
    return fallback;
  }
  if (/^[a-zA-Z0-9_-]{3,64}$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function resolveJwtExpiresIn(rawExpiresIn: string | undefined, fallback: string): string {
  const trimmed = rawExpiresIn?.trim();
  if (!trimmed) {
    return fallback;
  }
  if (/^\d+(s|m|h|d|w)$/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function resolveAppUrl(
  rawUrl: string | undefined,
  fallback = 'http://localhost:3000'
): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed.replace(/\/+$/, '');
    }
  } catch {
    // Ignore malformed URLs and fall back cleanly
  }
  return fallback;
}

export function buildCorsAllowlist(rawCorsOrigins?: string, appUrl?: string): string[] {
  const candidates = new Set<string>();

  if (rawCorsOrigins) {
    for (const entry of rawCorsOrigins.split(',')) {
      const trimmed = entry.trim().replace(/\/+$/, '');
      if (trimmed && trimmed !== '*' && /^https?:\/\//i.test(trimmed)) {
        candidates.add(trimmed);
      }
    }
  }

  if (appUrl) {
    const normalizedAppUrl = appUrl.trim().replace(/\/+$/, '');
    if (
      normalizedAppUrl &&
      normalizedAppUrl !== '*' &&
      /^https?:\/\//i.test(normalizedAppUrl)
    ) {
      candidates.add(normalizedAppUrl);
    }
  }

  candidates.add('http://localhost:3000');
  candidates.add('http://127.0.0.1:3000');
  candidates.add('http://localhost:5173');

  return Array.from(candidates);
}

function resolveSigningSecret(envName: 'JWT_SECRET' | 'JWT_REFRESH_SECRET'): string {
  const configured = process.env[envName]?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  return crypto.randomBytes(32).toString('hex');
}

const rawNodeEnv = process.env.NODE_ENV;
const nodeEnv: AppEnvConfig['nodeEnv'] =
  rawNodeEnv === 'production' || rawNodeEnv === 'test' ? rawNodeEnv : 'development';
const isProduction = nodeEnv === 'production';

export const env: AppEnvConfig = {
  nodeEnv,
  isProduction,
  isDevelopment: nodeEnv === 'development',
  port: parsePort(process.env.PORT, 3000),
  appUrl: resolveAppUrl(process.env.APP_URL, 'http://localhost:3000'),
  mongodbUri: resolveMongoUri(process.env.MONGODB_URI, 'mongodb://localhost:27017'),
  mongodbDbName: resolveMongoDbName(
    process.env.MONGODB_DB_NAME,
    process.env.MONGODB_URI,
    'medicore_hms'
  ),
  jwtSecret: resolveSigningSecret('JWT_SECRET'),
  jwtAccessExpiresIn: resolveJwtExpiresIn(process.env.JWT_ACCESS_EXPIRES_IN, '2h'),
  jwtRefreshSecret: resolveSigningSecret('JWT_REFRESH_SECRET'),
  jwtRefreshExpiresIn: resolveJwtExpiresIn(process.env.JWT_REFRESH_EXPIRES_IN, '7d'),
  bcryptSaltRounds: Math.min(
    14,
    Math.max(10, parsePositiveInt(process.env.BCRYPT_SALT_ROUNDS, 12, 10))
  ),
  corsAllowedOrigins: buildCorsAllowlist(process.env.CORS_ORIGIN, process.env.APP_URL),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000, 10000),
  rateLimitMaxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 500, 100),
};
