"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateQueryOptions = exports.getFlashStories = exports.getHighlights = exports.getCities = exports.getStory = exports.getStories = exports.normalizeCategory = exports.listCategories = void 0;
const zod_1 = require("zod");
const appError_1 = require("../utils/appError");
const gdeltClient_1 = require("./gdeltClient");
const categories = [
    { id: 'all', label: 'All', description: 'Mixed feed across all beats' },
    { id: 'sports', label: 'Sports', description: 'Global sports technology and events' },
    { id: 'politics', label: 'Politics', description: 'Worldwide political developments' },
    { id: 'tech-ai', label: 'Tech/AI', description: 'Innovation, AI, and emerging tech' },
    { id: 'markets', label: 'Markets', description: 'Global markets and economic news' },
    { id: 'science', label: 'Science', description: 'Science and space exploration highlights' },
];
const CATEGORY_QUERIES = {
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
const queryOptionsSchema = zod_1.z.object({
    category: zod_1.z.enum(['all', 'sports', 'politics', 'tech-ai', 'markets', 'science']).optional().default('all'),
    limit: zod_1.z
        .union([zod_1.z.string().transform((value) => Number(value)), zod_1.z.number()])
        .refine((value) => Number.isFinite(value) && value > 0 && value <= 50, {
        message: 'limit must be between 1 and 50',
    })
        .optional(),
    includeDescription: zod_1.z
        .union([zod_1.z.string().transform((value) => value === 'true'), zod_1.z.boolean()])
        .optional(),
    since: zod_1.z.string().datetime().optional(),
});
const storyCache = new Map();
const toDetail = (story) => ({
    ...story,
    content: story.description,
});
const cacheStories = (stories) => {
    stories.forEach((story) => {
        storyCache.set(story.id, toDetail(story));
    });
};
const listCategories = () => categories;
exports.listCategories = listCategories;
const normalizeCategory = (raw) => {
    const value = raw ?? 'all';
    const category = categories.find((item) => item.id === value);
    return (category?.id ?? 'all');
};
exports.normalizeCategory = normalizeCategory;
const buildQueryOptions = (options) => ({
    ...options,
    query: CATEGORY_QUERIES[options.category],
});
const getStories = async (options) => {
    const limit = options.limit ?? DEFAULT_LIMIT;
    const queryOptions = buildQueryOptions({ ...options, limit });
    try {
        const stories = await gdeltClient_1.gdeltClient.fetchStories(queryOptions);
        stories.forEach((story, index) => {
            story.spotlight = index === 0;
        });
        cacheStories(stories);
        return stories;
    }
    catch (error) {
        if (error instanceof appError_1.AppError && error.code.startsWith('upstream_')) {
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
exports.getStories = getStories;
const getStory = async (id) => {
    const cached = storyCache.get(id);
    if (cached) {
        return cached;
    }
    try {
        const detail = await gdeltClient_1.gdeltClient.fetchStoryById(id);
        if (detail) {
            storyCache.set(id, detail);
        }
        return detail;
    }
    catch (error) {
        if (error instanceof appError_1.AppError && error.code.startsWith('upstream_')) {
            console.warn('GDELT lookup failed, returning null detail', {
                storyId: id,
                code: error.code,
            });
            return null;
        }
        throw error;
    }
};
exports.getStory = getStory;
const getCities = async (options) => {
    const limit = options.limit ?? CITY_LIMIT;
    const stories = await (0, exports.getStories)({ ...options, limit, includeDescription: false });
    const cityMap = new Map();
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
exports.getCities = getCities;
const getHighlights = async () => {
    const highlightCategories = categories.filter((category) => category.id !== 'all');
    const results = await Promise.all(highlightCategories.map(async (category) => {
        const stories = await (0, exports.getStories)({ category: category.id, limit: 1, includeDescription: false });
        return stories[0]?.id;
    }));
    return highlightCategories.reduce((acc, category, index) => {
        const storyId = results[index];
        if (storyId) {
            acc[category.id] = storyId;
        }
        return acc;
    }, {});
};
exports.getHighlights = getHighlights;
const getFlashStories = async () => {
    const stories = await (0, exports.getStories)({ category: 'all', limit: FLASH_LIMIT, includeDescription: false });
    return stories.map((story) => ({ ...story, description: undefined }));
};
exports.getFlashStories = getFlashStories;
const validateQueryOptions = (data) => {
    const result = queryOptionsSchema.safeParse(data);
    if (!result.success) {
        throw new appError_1.AppError({
            message: 'Invalid query parameters',
            statusCode: 400,
            code: 'invalid_query',
            details: { errors: result.error.flatten() },
        });
    }
    const normalized = {
        category: result.data.category,
        limit: result.data.limit,
        includeDescription: result.data.includeDescription,
        since: result.data.since,
    };
    return normalized;
};
exports.validateQueryOptions = validateQueryOptions;
//# sourceMappingURL=storyService.js.map