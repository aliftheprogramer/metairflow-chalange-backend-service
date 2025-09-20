"use strict";
// src/api/features/role/admin/admin.routes.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../../core/middlewares/auth.middleware");
const property_routes_1 = __importDefault(require("./property/property.routes"));
const user_routes_1 = __importDefault(require("./user/user.routes"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect, (0, auth_middleware_1.authorize)('Admin'));
router.use('/property', property_routes_1.default);
router.use('/users', user_routes_1.default);
exports.default = router;
