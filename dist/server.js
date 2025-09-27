"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const config_1 = require("./config");
const server = app_1.default.listen(config_1.config.port, () => {
    console.log(`GlobePulse API listening on port ${config_1.config.port}`);
});
const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down...`);
    server.close(() => {
        console.log('Server closed.');
        process.exit(0);
    });
    setTimeout(() => {
        console.error('Forcing shutdown after timeout');
        process.exit(1);
    }, 10000).unref();
};
process.on('unhandledRejection', (err) => {
    console.error('Unhandled promise rejection', err);
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught exception', err);
});
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
//# sourceMappingURL=server.js.map