"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/app.ts
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const auth_routes_1 = __importDefault(require("./api/features/auth/auth.routes"));
const owner_route_1 = __importDefault(require("./api/features/role/owner/owner.route"));
const admin_routes_1 = __importDefault(require("./api/features/role/admin/admin.routes"));
const profile_routes_1 = __importDefault(require("./api/features/profile/profile.routes"));
const errorHandler_1 = require("./api/core/utils/errorHandler");
const apiResponse_1 = require("./api/core/utils/apiResponse");
const tenant_routes_1 = __importDefault(require("./api/features/role/tenant/tenant.routes"));
const property_routes_1 = __importDefault(require("./api/features/role/guest/property.routes"));
const app = (0, express_1.default)();
// === MIDDLEWARE ===
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
const corsOptions = {
    origin: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Length', 'X-Request-Id'],
    credentials: false,
    maxAge: 86400,
    optionsSuccessStatus: 204,
};
app.use((0, cors_1.default)(corsOptions));
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
// === ROUTES ===
app.use('/api/auth', auth_routes_1.default);
app.use('/api/properties', property_routes_1.default);
app.use('/api/owner', owner_route_1.default);
app.use('/api/admin', admin_routes_1.default);
app.use('/api/tenant', tenant_routes_1.default);
app.use('/api/profile', profile_routes_1.default);
// === ERROR HANDLING MIDDLEWARE ===
app.use((req, res, next) => {
    next(new errorHandler_1.ApiError(404, 'Route not found'));
});
app.use((err, req, res, next) => {
    let statusCode = 500;
    let message = 'An internal server error occurred.';
    let errors = [];
    if (err instanceof errorHandler_1.ApiError) {
        statusCode = err.statusCode;
        message = err.message;
        errors = err.errors;
    }
    else {
        console.error('UNHANDLED ERROR:', err);
    }
    const response = new apiResponse_1.ApiResponse(statusCode, null, message);
    if (errors.length > 0) {
        response.errors = errors;
    }
    delete response.success;
    res.status(statusCode).json(response);
});
exports.default = app;
