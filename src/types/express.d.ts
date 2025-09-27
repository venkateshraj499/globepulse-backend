import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    locale: string;
    requestId: string;
    user?: {
      id: string;
      scope?: string[];
      claims?: Record<string, unknown>;
    };
  }
}
