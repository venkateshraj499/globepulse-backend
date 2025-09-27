import { NextFunction, Request, RequestHandler, Response } from 'express';
export declare const asyncHandler: <T extends RequestHandler>(handler: T) => (req: Request, res: Response, next: NextFunction) => void;
