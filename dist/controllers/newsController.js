"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postFeedback = exports.getFlashStories = exports.getHighlights = exports.getStoryById = exports.getStories = exports.getCities = exports.getCategories = void 0;
const storyService_1 = require("../services/storyService");
const feedbackService_1 = require("../services/feedbackService");
const asyncHandler_1 = require("../utils/asyncHandler");
const cache_1 = require("../utils/cache");
const http_1 = require("../utils/http");
exports.getCategories = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    (0, cache_1.setCacheControl)(res, 300);
    res.json({ categories: (0, storyService_1.listCategories)() });
});
exports.getCities = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const options = (0, storyService_1.validateQueryOptions)((0, http_1.normalizeQueryParams)(req.query));
    const cities = await (0, storyService_1.getCities)(options);
    (0, cache_1.setCacheControl)(res, 60);
    res.json({ cities });
});
exports.getStories = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const options = (0, storyService_1.validateQueryOptions)((0, http_1.normalizeQueryParams)(req.query));
    const stories = await (0, storyService_1.getStories)(options);
    const limit = options.limit ?? 20;
    const nextCursor = stories.length === limit ? stories[stories.length - 1]?.publishedAt : undefined;
    (0, cache_1.setCacheControl)(res, 60);
    res.json({ category: options.category, stories, nextCursor });
});
exports.getStoryById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const story = await (0, storyService_1.getStory)(id);
    if (!story) {
        res.status(404).json({
            error: {
                code: 'resource_not_found',
                message: 'Story not found',
                details: { id },
            },
        });
        return;
    }
    (0, cache_1.setCacheControl)(res, 60);
    res.json(story);
});
exports.getHighlights = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const highlights = await (0, storyService_1.getHighlights)();
    (0, cache_1.setCacheControl)(res, 60);
    res.json({ highlights });
});
exports.getFlashStories = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const stories = await (0, storyService_1.getFlashStories)();
    (0, cache_1.setCacheControl)(res, 30);
    res.json({ stories });
});
exports.postFeedback = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const payload = (0, feedbackService_1.validateFeedback)(req.body);
    (0, feedbackService_1.enqueueFeedback)(payload);
    res.status(202).json({ status: 'queued' });
});
//# sourceMappingURL=newsController.js.map