"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const environment = process.env.NODE_ENV || 'development';
const fallback = (value, defaultValue) => {
    if (value === undefined || value === null || value === '') {
        return defaultValue;
    }
    return value;
};
exports.config = {
    env: environment,
    isProduction: environment === 'production',
    port: Number(process.env.PORT) || 3000,
    jwtSecret: fallback(process.env.JWT_SECRET, 'dev-secret'),
    rateLimit: {
        windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
        max: Number(process.env.RATE_LIMIT_MAX) || 120,
    },
    gdelt: {
        baseUrl: process.env.GDELT_BASE_URL || 'https://api.gdeltproject.org/api/v2/doc/doc',
        defaultMode: process.env.GDELT_MODE || 'ArtList',
        format: process.env.GDELT_FORMAT || 'JSON',
        defaultSort: process.env.GDELT_SORT || 'DateDesc',
        maxRecords: Number(process.env.GDELT_MAX_RECORDS) || 50,
    },
};
//# sourceMappingURL=index.js.map