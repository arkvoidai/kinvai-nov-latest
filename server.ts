import 'dotenv/config';
import { createApp } from './server/app.ts';
import { assertServerConfig, logStartupConfigTable } from './server/lib/config.ts';

async function start(): Promise<void> {
  const env = assertServerConfig(process.env);
  logStartupConfigTable(process.env);

  const listenPort = env.NODE_ENV === 'production' ? env.PORT : 3000;
  const app = await createApp();
  const server = app.listen(listenPort, '0.0.0.0', () => {
    console.log(`[kinvai] server listening on http://0.0.0.0:${listenPort}`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[kinvai] received ${signal}, shutting down cleanly...`);

    const forceTimer = setTimeout(() => {
      console.error('[kinvai] forced exit after shutdown timeout');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    server.close((err) => {
      clearTimeout(forceTimer);
      if (err) {
        console.error('[kinvai] shutdown error:', err.message);
        process.exit(1);
      }
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[kinvai] failed to start server: ${message}`);
  process.exit(1);
});
