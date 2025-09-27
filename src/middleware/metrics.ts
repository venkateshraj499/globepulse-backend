import { RequestHandler } from 'express';
import { requestCounter, requestDuration } from '../utils/metrics';

const normalizeRoute = (req: Parameters<RequestHandler>[0]): string => {
  if (req.route?.path) {
    return String(req.baseUrl + req.route.path);
  }
  return req.baseUrl || req.path || 'unknown';
};

export const metricsMiddleware: RequestHandler = (req, res, next) => {
  const endTimer = requestDuration.startTimer();

  res.on('finish', () => {
    const route = normalizeRoute(req);
    const labels = {
      method: req.method,
      route,
      status: String(res.statusCode),
    };

    requestCounter.inc(labels);
    endTimer(labels);
  });

  next();
};
