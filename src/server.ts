import app from './app';
import { config } from './config';

const server = app.listen(config.port, () => {
  console.log(`GlobePulse API listening on port ${config.port}`);
});

const shutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forcing shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception', err);
});

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
