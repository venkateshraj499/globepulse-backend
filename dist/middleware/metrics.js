"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsMiddleware = void 0;
const metrics_1 = require("../utils/metrics");
const normalizeRoute = (req) => {
    if (req.route?.path) {
        return String(req.baseUrl + req.route.path);
    }
    return req.baseUrl || req.path || 'unknown';
};
const metricsMiddleware = (req, res, next) => {
    const endTimer = metrics_1.requestDuration.startTimer();
    res.on('finish', () => {
        const route = normalizeRoute(req);
        const labels = {
            method: req.method,
            route,
            status: String(res.statusCode),
        };
        metrics_1.requestCounter.inc(labels);
        endTimer(labels);
    });
    next();
};
exports.metricsMiddleware = metricsMiddleware;
//# sourceMappingURL=metrics.js.map