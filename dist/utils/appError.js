"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
class AppError extends Error {
    constructor(options) {
        super(options.message);
        this.name = 'AppError';
        this.statusCode = options.statusCode ?? 500;
        this.code = options.code ?? 'internal_error';
        this.details = options.details;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
//# sourceMappingURL=appError.js.map