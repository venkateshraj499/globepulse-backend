import { collectDefaultMetrics, Counter, Histogram, Registry } from 'prom-client';

const register = new Registry();
collectDefaultMetrics({ register, prefix: 'globepulse_' });

export const requestDuration = new Histogram({
  name: 'globepulse_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'] as const,
  buckets: [0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2],
  registers: [register],
});

export const requestCounter = new Counter({
  name: 'globepulse_request_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'] as const,
  registers: [register],
});

export const metricsRegistry = register;
