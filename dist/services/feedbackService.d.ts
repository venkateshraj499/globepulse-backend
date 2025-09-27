import { FeedbackPayload } from '../types/api';
export declare const validateFeedback: (data: unknown) => FeedbackPayload;
export declare const enqueueFeedback: (payload: FeedbackPayload) => void;
