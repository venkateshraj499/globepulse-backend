"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authGuard = void 0;
const authGuard = (req, _res, next) => {
    req.user = req.user ?? {
        id: 'local-user',
        scope: ['*'],
    };
    next();
};
exports.authGuard = authGuard;
//# sourceMappingURL=auth.js.map