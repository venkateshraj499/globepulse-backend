"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeWhitespace = exports.decodeHtmlEntities = exports.stripHtmlTags = void 0;
const ENTITY_MAP = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
};
const stripHtmlTags = (value) => value.replace(/<[^>]+>/g, '');
exports.stripHtmlTags = stripHtmlTags;
const decodeHtmlEntities = (value) => value.replace(/(&amp;|&lt;|&gt;|&quot;|&#39;|&apos;)/g, (entity) => ENTITY_MAP[entity] ?? entity);
exports.decodeHtmlEntities = decodeHtmlEntities;
const sanitizeWhitespace = (value) => value.replace(/\s+/g, ' ').trim();
exports.sanitizeWhitespace = sanitizeWhitespace;
//# sourceMappingURL=html.js.map