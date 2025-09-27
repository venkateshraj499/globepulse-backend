"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsRegistry = exports.requestCounter = exports.requestDuration = void 0;
const prom_client_1 = require("prom-client");
const register = new prom_client_1.Registry();
(0, prom_client_1.collectDefaultMetrics)({ register, prefix: 'globepulse_' });
exports.requestDuration = new prom_client_1.Histogram({
    name: 'globepulse_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2],
    registers: [register],
});
exports.requestCounter = new prom_client_1.Counter({
    name: 'globepulse_request_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [register],
});
exports.metricsRegistry = register;
//# sourceMappingURL=metrics.js.map