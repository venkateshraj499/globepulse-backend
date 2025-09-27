"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.notFoundHandler = void 0;
const appError_1 = require("../utils/appError");
const formatError = (error, statusCode) => ({
    error: {
        code: error instanceof appError_1.AppError ? error.code : 'internal_error',
        message: error.message || 'An unexpected error occurred',
        details: error instanceof appError_1.AppError ? error.details ?? {} : {},
    },
    statusCode,
});
const notFoundHandler = (_req, res) => {
    res.status(404).json({
        error: {
            code: 'resource_not_found',
            message: 'The requested resource could not be found',
            details: {},
        },
    });
};
exports.notFoundHandler = notFoundHandler;
const errorHandler = (error, req, res, _next) => {
    const statusCode = error instanceof appError_1.AppError ? error.statusCode : 500;
    const payload = formatError(error, statusCode);
    res.status(statusCode).json({
        ...payload,
        error: {
            ...payload.error,
            details: {
                ...payload.error.details,
                requestId: req.requestId,
            },
        },
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map