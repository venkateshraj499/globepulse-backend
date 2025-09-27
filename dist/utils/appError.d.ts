export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: Record<string, unknown>;
    constructor(options: {
        message: string;
        statusCode?: number;
        code?: string;
        details?: Record<string, unknown>;
    });
}
