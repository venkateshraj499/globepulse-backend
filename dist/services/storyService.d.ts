import { Category, CategoryId, CitySummary, HighlightMap, StoryDetail, StorySummary } from '../types/api';
type QueryOptions = {
    category: CategoryId;
    limit?: number;
    includeDescription?: boolean;
    since?: string;
};
export declare const listCategories: () => Category[];
export declare const normalizeCategory: (raw: string | undefined) => CategoryId;
export declare const getStories: (options: QueryOptions) => Promise<StorySummary[]>;
export declare const getStory: (id: string) => Promise<StoryDetail | null>;
export declare const getCities: (options: QueryOptions) => Promise<CitySummary[]>;
export declare const getHighlights: () => Promise<HighlightMap>;
export declare const getFlashStories: () => Promise<StorySummary[]>;
export declare const validateQueryOptions: (data: Record<string, unknown>) => QueryOptions;
export {};
