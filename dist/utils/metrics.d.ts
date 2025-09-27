import { Counter, Histogram, Registry } from 'prom-client';
export declare const requestDuration: Histogram<"method" | "route" | "status">;
export declare const requestCounter: Counter<"method" | "route" | "status">;
export declare const metricsRegistry: Registry<"text/plain; version=0.0.4; charset=utf-8">;
