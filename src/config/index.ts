import dotenv from 'dotenv';

dotenv.config();

type Environment = 'development' | 'test' | 'production';

const environment = (process.env.NODE_ENV as Environment) || 'development';

const fallback = <T>(value: T | undefined, defaultValue: T): T => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }
  return value;
};

export const config = {
  env: environment,
  isProduction: environment === 'production',
  port: Number(process.env.PORT) || 3000,
  jwtSecret: fallback(process.env.JWT_SECRET, 'dev-secret'),
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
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

export type Config = typeof config;
