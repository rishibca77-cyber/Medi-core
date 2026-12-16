import type { NextFunction, Request, Response } from 'express';
import { userStore, type PublicUserProfile, toPublicUserProfile } from '../services/userStore';
import { ApiError } from '../utils/apiError';
import { verifyAccessToken, type AccessTokenPayload } from '../utils/jwt';
import type { UserRole } from '../validators/authValidator';

export const SESSION_COOKIE_NAME = 'medicore_session';

export interface AuthenticatedRequest extends Request {
  user?: PublicUserProfile;
  authTokenPayload?: AccessTokenPayload;
}

export function extractBearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader) return null;
  const parts = authorizationHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return null;
  }
  return parts[1] || null;
}

export function extractRequestToken(req: Request): {
  token: string | null;
  source: 'bearer' | 'cookie' | null;
} {
  const bearer = extractBearerToken(req.headers.authorization);
  if (bearer) {
    return { token: bearer, source: 'bearer' };
  }

  const cookieToken =
    req.cookies && typeof req.cookies[SESSION_COOKIE_NAME] === 'string'
      ? req.cookies[SESSION_COOKIE_NAME].trim()
      : '';
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' };
  }

  return { token: null, source: null };
}

function hasValidCsrfSignal(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'XMLHttpRequest') {
    return true;
  }

  const origin = req.headers.origin;
  if (!origin) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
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

export async function authenticateJwt(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const { token, source } = extractRequestToken(req);
  if (!token) {
    next(new ApiError(401, 'Authentication required. Please log in to continue.'));
    return;
  }

  // Enforce CSRF protection on cookie-authenticated state-changing requests
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (source === 'cookie' && mutatingMethods.includes(req.method.toUpperCase())) {
    if (!hasValidCsrfSignal(req)) {
      next(new ApiError(403, 'Cross-site request blocked: missing verification header.'));
      return;
    }
  }

  try {
    const decoded = verifyAccessToken(token);
    const userRecord = await userStore.findById(decoded.sub);
    if (!userRecord) {
      next(new ApiError(401, 'Session user no longer exists. Please log in again.'));
      return;
    }

    req.user = toPublicUserProfile(userRecord);
    req.authTokenPayload = decoded;
    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(
          403,
          `Access restricted to ${allowedRoles.join(', ')}. Your current role is ${req.user.role}.`
        )
      );
      return;
    }

    next();
  };
}
