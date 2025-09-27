import { z } from 'zod';
import { Category, CategoryId, CitySummary, HighlightMap, StoryDetail, StorySummary } from '../types/api';
import { AppError } from '../utils/appError';
import { gdeltClient, StoryQueryOptions as UpstreamStoryQueryOptions } from './gdeltClient';

const categories: Category[] = [
  { id: 'all', label: 'All', description: 'Mixed feed across all beats' },
  { id: 'sports', label: 'Sports', description: 'Global sports technology and events' },
  { id: 'politics', label: 'Politics', description: 'Worldwide political developments' },
  { id: 'tech-ai', label: 'Tech/AI', description: 'Innovation, AI, and emerging tech' },
  { id: 'markets', label: 'Markets', description: 'Global markets and economic news' },
  { id: 'science', label: 'Science', description: 'Science and space exploration highlights' },
];

const CATEGORY_QUERIES: Record<CategoryId, string> = {
  all: 'global AND (news OR update)',
  sports: '(sports OR olympics OR football OR cricket OR tennis)',
  politics: '(politics OR election OR parliament OR policy)',
  'tech-ai': '(technology OR "artificial intelligence" OR AI OR robotics)',
  markets: '(markets OR economy OR finance OR stocks OR trade)',
  science: '(science OR research OR space OR climate)',
};

const DEFAULT_LIMIT = 20;
const CITY_LIMIT = 50;
const FLASH_LIMIT = 10;

const queryOptionsSchema = z.object({
  category: z.enum(['all', 'sports', 'politics', 'tech-ai', 'markets', 'science']).optional().default('all'),
  limit: z
    .union([z.string().transform((value) => Number(value)), z.number()])
    .refine((value) => Number.isFinite(value) && value > 0 && value <= 50, {
      message: 'limit must be between 1 and 50',
    })
    .optional(),
  includeDescription: z
    .union([z.string().transform((value) => value === 'true'), z.boolean()])
    .optional(),
  since: z.string().datetime().optional(),
});

type QueryOptions = {
  category: CategoryId;
  limit?: number;
  includeDescription?: boolean;
  since?: string;
};

const storyCache = new Map<string, StoryDetail>();

const toDetail = (story: StorySummary): StoryDetail => ({
  ...story,
  content: story.description,
});

const cacheStories = (stories: StorySummary[]) => {
  stories.forEach((story) => {
    storyCache.set(story.id, toDetail(story));
  });
};

export const listCategories = () => categories;

export const normalizeCategory = (raw: string | undefined) => {
  const value = raw ?? 'all';
  const category = categories.find((item) => item.id === value);
  return (category?.id ?? 'all') as CategoryId;
};

const buildQueryOptions = (options: QueryOptions): UpstreamStoryQueryOptions & { query: string } => ({
  ...options,
  query: CATEGORY_QUERIES[options.category],
});

export const getStories = async (options: QueryOptions): Promise<StorySummary[]> => {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const queryOptions = buildQueryOptions({ ...options, limit });
  try {
    const stories = await gdeltClient.fetchStories(queryOptions);

    stories.forEach((story, index) => {
      story.spotlight = index === 0;
    });

    cacheStories(stories);
    return stories;
  } catch (error) {
    if (error instanceof AppError && error.code.startsWith('upstream_')) {
      console.warn('GDELT fetch failed, returning empty story list', {
        category: options.category,
        limit,
        code: error.code,
      });
      return [];
    }

    throw error;
  }
};

export const getStory = async (id: string): Promise<StoryDetail | null> => {
  const cached = storyCache.get(id);
  if (cached) {
    return cached;
  }

  try {
    const detail = await gdeltClient.fetchStoryById(id);

    if (detail) {
      storyCache.set(id, detail);
    }

    return detail;
  } catch (error) {
    if (error instanceof AppError && error.code.startsWith('upstream_')) {
      console.warn('GDELT lookup failed, returning null detail', {
        storyId: id,
        code: error.code,
      });
      return null;
    }

    throw error;
  }
};

export const getCities = async (options: QueryOptions): Promise<CitySummary[]> => {
  const limit = options.limit ?? CITY_LIMIT;
  const stories = await getStories({ ...options, limit, includeDescription: false });
  const cityMap = new Map<string, CitySummary>();

  stories.forEach((story) => {
    const key = `${story.city}|${story.country ?? ''}`;

    if (!cityMap.has(key)) {
      cityMap.set(key, {
        city: story.city,
        country: story.country,
        latitude: story.latitude,
        longitude: story.longitude,
        storyId: story.id,
      });
    }
  });

  return Array.from(cityMap.values());
};

export const getHighlights = async (): Promise<HighlightMap> => {
  const highlightCategories = categories.filter((category) => category.id !== 'all');

  const results = await Promise.all(
    highlightCategories.map(async (category) => {
      const stories = await getStories({ category: category.id, limit: 1, includeDescription: false });
      return stories[0]?.id;
    }),
  );

  return highlightCategories.reduce<HighlightMap>((acc, category, index) => {
    const storyId = results[index];
    if (storyId) {
      acc[category.id as Exclude<CategoryId, 'all'>] = storyId;
    }
    return acc;
  }, {});
};

export const getFlashStories = async (): Promise<StorySummary[]> => {
  const stories = await getStories({ category: 'all', limit: FLASH_LIMIT, includeDescription: false });
  return stories.map((story) => ({ ...story, description: undefined }));
};

export const validateQueryOptions = (data: Record<string, unknown>): QueryOptions => {
  const result = queryOptionsSchema.safeParse(data);
  if (!result.success) {
    throw new AppError({
      message: 'Invalid query parameters',
      statusCode: 400,
      code: 'invalid_query',
      details: { errors: result.error.flatten() },
    });
  }

  const normalized: QueryOptions = {
    category: result.data.category,
    limit: result.data.limit,
    includeDescription: result.data.includeDescription,
    since: result.data.since,
  };

  return normalized;
};
