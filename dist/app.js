"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const compression_1 = __importDefault(require("compression"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const config_1 = require("./config");
const errorHandler_1 = require("./middleware/errorHandler");
const metrics_1 = require("./middleware/metrics");
const rateLimiter_1 = require("./middleware/rateLimiter");
const requestContext_1 = require("./middleware/requestContext");
const routes_1 = __importDefault(require("./routes"));
const metrics_2 = require("./utils/metrics");
const app = (0, express_1.default)();
app.disable('x-powered-by');
app.set('etag', 'weak');
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use((0, cors_1.default)());
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '1mb' }));
app.use(express_1.default.urlencoded({ extended: false }));
app.use(requestContext_1.requestContext);
app.use(metrics_1.metricsMiddleware);
app.use(rateLimiter_1.rateLimiter);
morgan_1.default.token('request-id', (req) => req.requestId);
app.use((0, morgan_1.default)(':remote-addr :method :url :status :res[content-length] - :response-time ms req=:request-id'));
app.get('/healthz', (req, res) => {
    res.json({
        status: 'ok',
        environment: config_1.config.env,
        requestId: req.requestId,
    });
});
app.get('/metrics', async (_req, res, next) => {
    try {
        res.set('Content-Type', metrics_2.metricsRegistry.contentType);
        res.send(await metrics_2.metricsRegistry.metrics());
    }
    catch (error) {
        next(error);
    }
});
app.use('/api/v1', routes_1.default);
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map