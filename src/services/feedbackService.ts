import { z } from 'zod';
import { FeedbackPayload } from '../types/api';
import { AppError } from '../utils/appError';

const feedbackSchema = z.object({
  storyId: z.string().min(1),
  action: z.enum(['bookmark', 'dismiss', 'like', 'dislike']),
  context: z.record(z.string(), z.unknown()).optional(),
});

const feedbackQueue: Array<FeedbackPayload & { receivedAt: string }> = [];

export const validateFeedback = (data: unknown): FeedbackPayload => {
  const result = feedbackSchema.safeParse(data);
  if (!result.success) {
    throw new AppError({
      message: 'Invalid feedback payload',
      statusCode: 400,
      code: 'invalid_payload',
      details: { errors: result.error.flatten() },
    });
  }

  return result.data;
};

export const enqueueFeedback = (payload: FeedbackPayload) => {
  feedbackQueue.push({ ...payload, receivedAt: new Date().toISOString() });
};
