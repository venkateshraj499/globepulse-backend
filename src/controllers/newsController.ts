import { Request, Response } from 'express';
import {
  getCities as getCityAggregations,
  getFlashStories as getFlashStoriesService,
  getHighlights as getHighlightsService,
  getStories as getStoriesService,
  getStory as getStoryService,
  listCategories,
  validateQueryOptions,
} from '../services/storyService';
import { enqueueFeedback, validateFeedback } from '../services/feedbackService';
import { asyncHandler } from '../utils/asyncHandler';
import { setCacheControl } from '../utils/cache';
import { normalizeQueryParams } from '../utils/http';

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  setCacheControl(res, 300);
  res.json({ categories: listCategories() });
});

export const getCities = asyncHandler(async (req: Request, res: Response) => {
  const options = validateQueryOptions(normalizeQueryParams(req.query));
  const cities = await getCityAggregations(options);
  setCacheControl(res, 60);
  res.json({ cities });
});

export const getStories = asyncHandler(async (req: Request, res: Response) => {
  const options = validateQueryOptions(normalizeQueryParams(req.query));
  const stories = await getStoriesService(options);
  const limit = options.limit ?? 20;
  const nextCursor = stories.length === limit ? stories[stories.length - 1]?.publishedAt : undefined;

  setCacheControl(res, 60);
  res.json({ category: options.category, stories, nextCursor });
});

export const getStoryById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const story = await getStoryService(id);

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

  setCacheControl(res, 60);
  res.json(story);
});

export const getHighlights = asyncHandler(async (_req: Request, res: Response) => {
  const highlights = await getHighlightsService();
  setCacheControl(res, 60);
  res.json({ highlights });
});

export const getFlashStories = asyncHandler(async (_req: Request, res: Response) => {
  const stories = await getFlashStoriesService();
  setCacheControl(res, 30);
  res.json({ stories });
});

export const postFeedback = asyncHandler(async (req: Request, res: Response) => {
  const payload = validateFeedback(req.body);
  enqueueFeedback(payload);

  res.status(202).json({ status: 'queued' });
});
