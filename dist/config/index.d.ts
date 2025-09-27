type Environment = 'development' | 'test' | 'production';
export declare const config: {
    env: Environment;
    isProduction: boolean;
    port: number;
    jwtSecret: string;
    rateLimit: {
        windowMs: number;
        max: number;
    };
    gdelt: {
        baseUrl: string;
        defaultMode: string;
        format: string;
        defaultSort: string;
        maxRecords: number;
    };
};
export type Config = typeof config;
export {};
