"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestContext = void 0;
const crypto_1 = require("crypto");
const DEFAULT_LOCALE = 'en-US';
const requestContext = (req, _res, next) => {
    const headerId = req.headers['x-request-id'];
    req.requestId = typeof headerId === 'string' && headerId.length > 0 ? headerId : (0, crypto_1.randomUUID)();
    const acceptLanguage = req.headers['accept-language'];
    req.locale = typeof acceptLanguage === 'string' && acceptLanguage.length > 0 ? acceptLanguage : DEFAULT_LOCALE;
    next();
};
exports.requestContext = requestContext;
//# sourceMappingURL=requestContext.js.map