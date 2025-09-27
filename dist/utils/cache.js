"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setCacheControl = void 0;
const setCacheControl = (res, seconds) => {
    res.set('Cache-Control', `public, max-age=${seconds}, s-maxage=${seconds}`);
};
exports.setCacheControl = setCacheControl;
//# sourceMappingURL=cache.js.map