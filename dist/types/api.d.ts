export type CategoryId = 'all' | 'sports' | 'politics' | 'tech-ai' | 'markets' | 'science';
export interface Category {
    id: CategoryId;
    label: string;
    description: string;
}
export interface StoryLocation {
    city: string;
    country?: string;
    latitude?: number;
    longitude?: number;
}
export interface StorySummary extends StoryLocation {
    id: string;
    category: CategoryId;
    headline: string;
    description?: string;
    publishedAt: string;
    source?: string;
    spotlight?: boolean;
    tags?: string[];
    thumbnailUrl?: string;
}
export interface StoryDetail extends StorySummary {
    content?: string;
    related?: Array<Pick<StorySummary, 'id' | 'headline'>>;
}
export interface CitySummary extends StoryLocation {
    storyId: string;
}
type HighlightCategory = Exclude<CategoryId, 'all'>;
export type HighlightMap = Partial<Record<HighlightCategory, string>>;
export interface FeedbackPayload {
    storyId: string;
    action: 'bookmark' | 'dismiss' | 'like' | 'dislike';
    context?: Record<string, unknown>;
}
export {};
