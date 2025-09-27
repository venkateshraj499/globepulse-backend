"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractUrlFromId = exports.createStoryId = void 0;
const createStoryId = (url) => {
    return Buffer.from(url, 'utf8').toString('base64url');
};
exports.createStoryId = createStoryId;
const extractUrlFromId = (id) => {
    try {
        return Buffer.from(id, 'base64url').toString('utf8');
    }
    catch (error) {
        return null;
    }
};
exports.extractUrlFromId = extractUrlFromId;
//# sourceMappingURL=id.js.map