import { NextFunction, Request, Response } from 'express';
export declare const notFoundHandler: (_req: Request, res: Response) => void;
export declare const errorHandler: (error: Error, req: Request, res: Response, _next: NextFunction) => void;
