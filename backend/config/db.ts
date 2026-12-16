import mongoose from 'mongoose';
import { env } from './env';

export interface DatabaseConnectionStatus {
  connected: boolean;
  mode: 'mongodb' | 'memory-fallback';
  uri: string;
  dbName: string;
  readyState: number;
  lastError: string | null;
}

let dbStatus: DatabaseConnectionStatus = {
  connected: false,
  mode: 'memory-fallback',
  uri: env.mongodbUri,
  dbName: env.mongodbDbName,
  readyState: 0,
  lastError: null,
};

export function getDatabaseStatus(): DatabaseConnectionStatus {
  const readyState = mongoose.connection.readyState;
  const isConnected = readyState === 1;
  return {
    ...dbStatus,
    connected: isConnected,
    mode: isConnected ? 'mongodb' : 'memory-fallback',
    readyState,
  };
}

export async function connectDatabase(): Promise<DatabaseConnectionStatus> {
  const targetUri = env.mongodbUri || 'mongodb://localhost:27017';
  dbStatus.uri = targetUri;
  dbStatus.dbName = env.mongodbDbName;

  try {
    await mongoose.connect(targetUri, {
      dbName: env.mongodbDbName,
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });

    dbStatus = {
      connected: true,
      mode: 'mongodb',
      uri: targetUri,
      dbName: env.mongodbDbName,
      readyState: mongoose.connection.readyState,
      lastError: null,
    };

    console.info(
      `[MediCore DB] Connected to MongoDB at ${targetUri} (db: ${env.mongodbDbName})`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to reach MongoDB daemon';
    dbStatus = {
      connected: false,
      mode: 'memory-fallback',
      uri: targetUri,
      dbName: env.mongodbDbName,
      readyState: mongoose.connection.readyState,
      lastError: message,
    };

    console.warn(
      `[MediCore DB] Local MongoDB at ${targetUri} is not reachable (${message}). Running with in-memory MongoDB fallback store.`
    );
  }

  return getDatabaseStatus();
}
