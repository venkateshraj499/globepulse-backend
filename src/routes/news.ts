import { Router } from 'express';
import {
  getCategories,
  getCities,
  getStories,
  getStoryById,
  getHighlights,
  getFlashStories,
  postFeedback,
} from '../controllers/newsController';

const router = Router();

router.get('/categories', getCategories);
router.get('/cities', getCities);
router.get('/stories', getStories);
router.get('/stories/highlights', getHighlights);
router.get('/stories/flash', getFlashStories);
router.get('/stories/:id', getStoryById);
router.post('/stories/feedback', postFeedback);

export default router;
