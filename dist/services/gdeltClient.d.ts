import { CategoryId, StoryDetail, StorySummary } from '../types/api';
export interface StoryQueryOptions {
    category: CategoryId;
    limit?: number;
    includeDescription?: boolean;
    since?: string;
}
export declare class GdeltClient {
    private readonly baseUrl;
    private readonly maxRecords;
    constructor(baseUrl?: string, maxRecords?: number);
    fetchStories(options: StoryQueryOptions & {
        query: string;
    }): Promise<StorySummary[]>;
    fetchStoryById(id: string): Promise<StoryDetail | null>;
}
export declare const gdeltClient: GdeltClient;
