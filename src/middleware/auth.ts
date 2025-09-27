import { RequestHandler } from 'express';

export const authGuard: RequestHandler = (req, _res, next) => {
  req.user = req.user ?? {
    id: 'local-user',
    scope: ['*'],
  };

  next();
};
