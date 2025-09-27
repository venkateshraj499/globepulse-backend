"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeQueryParams = void 0;
const normalizeQueryParams = (query) => {
    return Object.entries(query).reduce((acc, [key, value]) => {
        if (Array.isArray(value)) {
            acc[key] = value[0];
        }
        else {
            acc[key] = value;
        }
        return acc;
    }, {});
};
exports.normalizeQueryParams = normalizeQueryParams;
//# sourceMappingURL=http.js.map