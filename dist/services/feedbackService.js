"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enqueueFeedback = exports.validateFeedback = void 0;
const zod_1 = require("zod");
const appError_1 = require("../utils/appError");
const feedbackSchema = zod_1.z.object({
    storyId: zod_1.z.string().min(1),
    action: zod_1.z.enum(['bookmark', 'dismiss', 'like', 'dislike']),
    context: zod_1.z.record(zod_1.z.string(), zod_1.z.unknown()).optional(),
});
const feedbackQueue = [];
const validateFeedback = (data) => {
    const result = feedbackSchema.safeParse(data);
    if (!result.success) {
        throw new appError_1.AppError({
            message: 'Invalid feedback payload',
            statusCode: 400,
            code: 'invalid_payload',
            details: { errors: result.error.flatten() },
        });
    }
    return result.data;
};
exports.validateFeedback = validateFeedback;
const enqueueFeedback = (payload) => {
    feedbackQueue.push({ ...payload, receivedAt: new Date().toISOString() });
};
exports.enqueueFeedback = enqueueFeedback;
//# sourceMappingURL=feedbackService.js.map