import { Response } from 'express';

export const setCacheControl = (res: Response, seconds: number) => {
  res.set('Cache-Control', `public, max-age=${seconds}, s-maxage=${seconds}`);
};
