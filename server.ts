import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createExpressApp } from './backend/app';
import { connectDatabase } from './backend/config/db';
import { env } from './backend/config/env';
import { seedMongoCollectionsIfEmpty } from './backend/services/hmsRepository';

async function startServer(): Promise<void> {
  // Connect to MongoDB (defaults to mongodb://localhost:27017/medicore_hms) and seed collections if empty
  await connectDatabase();
  await seedMongoCollectionsIfEmpty();

  const app = createExpressApp();

  if (env.isProduction) {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get(/^(?!\/api\/).*/, (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.info(
      `[MediCore HMS] Server running in ${env.nodeEnv} mode on http://localhost:${env.port}`
    );
  });

  const gracefulShutdown = (signal: string) => {
    console.info(`[MediCore HMS] Received ${signal}. Closing HTTP server gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
}

startServer().catch((error: unknown) => {
  console.error('[MediCore HMS] Failed to start server:', error);
  process.exit(1);
});
