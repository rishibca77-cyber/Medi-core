import type { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db';
import { env } from '../config/env';
import { asyncHandler, sendApiResponse } from '../utils/apiResponse';

export interface HealthStatusPayload {
  service: string;
  phase: {
    current: number;
    total: number;
    title: string;
    nextPhase: string;
  };
  environment: string;
  nodeVersion: string;
  uptimeSeconds: number;
  database: {
    provider: string;
    uri: string;
    dbName: string;
    mode: 'mongodb' | 'memory-fallback';
    connected: boolean;
    connectionState: string;
    mongooseModelsCount: number;
  };
  securityControls: string[];
  checkedAt: string;
}

export const getHealthStatus = asyncHandler(async (_req: Request, res: Response) => {
  const dbStatus = getDatabaseStatus();

  const payload: HealthStatusPayload = {
    service: 'MediCore HMS API',
    phase: {
      current: 13,
      total: 13,
      title: 'Full MERN Stack HMS & Antigravity Local Runtime Ready',
      nextPhase: 'Production & Local Antigravity IDE Ready',
    },
    environment: env.nodeEnv,
    nodeVersion: process.version,
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      provider: 'MongoDB + Mongoose ODM (14 Models)',
      uri: dbStatus.uri,
      dbName: dbStatus.dbName,
      mode: dbStatus.mode,
      connected: dbStatus.connected,
      connectionState: dbStatus.connected
        ? `Connected to ${dbStatus.uri}/${dbStatus.dbName}`
        : `Target ${dbStatus.uri}/${dbStatus.dbName} (Active In-Memory Mongo Fallback)`,
      mongooseModelsCount: 14,
    },
    securityControls: [
      'Helmet HTTP Security Headers',
      'Allowlist CORS Policy',
      'bcryptjs Password Hashing',
      'JWT Bearer & HttpOnly Cookie Session',
      'Role-Based Access Control (5 Roles)',
      'NoSQL Operator Sanitization',
    ],
    checkedAt: new Date().toISOString(),
  };

  sendApiResponse(res, 200, payload, 'MediCore HMS API is operational');
});
