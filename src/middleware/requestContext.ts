import { randomUUID } from 'crypto';
import { RequestHandler } from 'express';

const DEFAULT_LOCALE = 'en-US';

export const requestContext: RequestHandler = (req, _res, next) => {
  const headerId = req.headers['x-request-id'];
  req.requestId = typeof headerId === 'string' && headerId.length > 0 ? headerId : randomUUID();

  const acceptLanguage = req.headers['accept-language'];
  req.locale = typeof acceptLanguage === 'string' && acceptLanguage.length > 0 ? acceptLanguage : DEFAULT_LOCALE;

  next();
};
