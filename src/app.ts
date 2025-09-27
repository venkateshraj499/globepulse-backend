import compression from 'compression';
import cors from 'cors';
import express, { type Request } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { metricsMiddleware } from './middleware/metrics';
import { rateLimiter } from './middleware/rateLimiter';
import { requestContext } from './middleware/requestContext';
import apiRouter from './routes';
import { metricsRegistry } from './utils/metrics';

const app = express();

app.disable('x-powered-by');
app.set('etag', 'weak');

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(requestContext);
app.use(metricsMiddleware);
app.use(rateLimiter);

morgan.token('request-id', (req) => (req as Request).requestId);

app.use(
  morgan(':remote-addr :method :url :status :res[content-length] - :response-time ms req=:request-id'),
);

app.get('/healthz', (req, res) => {
  res.json({
    status: 'ok',
    environment: config.env,
    requestId: req.requestId,
  });
});

app.get('/metrics', async (_req, res, next) => {
  try {
    res.set('Content-Type', metricsRegistry.contentType);
    res.send(await metricsRegistry.metrics());
  } catch (error) {
    next(error);
  }
});

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
