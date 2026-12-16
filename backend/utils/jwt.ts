import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { UserRole } from '../validators/authValidator';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  jti: string;
  exp?: number;
  iat?: number;
}

// Tracks revoked JWT IDs until expiration so logged-out tokens cannot be replayed
const revokedTokenIds = new Map<string, number>();

function pruneExpiredRevocations(): void {
  const nowSeconds = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revokedTokenIds.entries()) {
    if (exp <= nowSeconds) {
      revokedTokenIds.delete(jti);
    }
  }
}

export function signAccessToken(user: {
  id: string;
  email: string;
  role: UserRole;
}): { token: string; jti: string } {
  const jti = crypto.randomUUID();
  const payload: AccessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    jti,
  };

  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
    issuer: 'medicore-hms',
  });

  return { token, jti };
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  pruneExpiredRevocations();
  const decoded = jwt.verify(token, env.jwtSecret, {
    issuer: 'medicore-hms',
  }) as AccessTokenPayload;

  if (!decoded?.sub || !decoded?.jti || revokedTokenIds.has(decoded.jti)) {
    const err = new Error('Token has been revoked or is invalid');
    err.name = 'JsonWebTokenError';
    throw err;
  }

  return decoded;
}

export function revokeAccessToken(jti: string, exp?: number): void {
  pruneExpiredRevocations();
  const fallbackExp = Math.floor(Date.now() / 1000) + 3600;
  revokedTokenIds.set(jti, exp ?? fallbackExp);
}

export function clearRevokedTokensForTests(): void {
  revokedTokenIds.clear();
}
