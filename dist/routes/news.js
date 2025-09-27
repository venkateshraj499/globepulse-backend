"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const newsController_1 = require("../controllers/newsController");
const router = (0, express_1.Router)();
router.get('/categories', newsController_1.getCategories);
router.get('/cities', newsController_1.getCities);
router.get('/stories', newsController_1.getStories);
router.get('/stories/highlights', newsController_1.getHighlights);
router.get('/stories/flash', newsController_1.getFlashStories);
router.get('/stories/:id', newsController_1.getStoryById);
router.post('/stories/feedback', newsController_1.postFeedback);
exports.default = router;
//# sourceMappingURL=news.js.map