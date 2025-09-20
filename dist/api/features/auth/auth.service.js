"use strict";
// src/api/services/auth.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = exports.registerUser = void 0;
const prisma_1 = __importDefault(require("../../core/config/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errorHandler_1 = require("../../core/utils/errorHandler");
const registerUser = async (userData) => {
    const { email, password, name, role } = userData;
    if (role === 'Admin') {
        throw new errorHandler_1.ApiError(403, 'Admin registration is not allowed via this route.');
    }
    const existingUser = await prisma_1.default.user.findUnique({ where: { email } });
    if (existingUser) {
        // Menggunakan ApiError dengan status 409 Conflict
        throw new errorHandler_1.ApiError(409, 'Email already in use.');
    }
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    const newUser = await prisma_1.default.user.create({
        data: {
            email,
            name,
            password: hashedPassword,
            role,
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
        },
    });
    return newUser;
};
exports.registerUser = registerUser;
const loginUser = async (loginData) => {
    const { email, password } = loginData;
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user) {
        // Menggunakan ApiError dengan status 401 Unauthorized
        throw new errorHandler_1.ApiError(401, 'Invalid email or password.');
    }
    const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        throw new errorHandler_1.ApiError(401, 'Invalid email or password.');
    }
    const token = jsonwebtoken_1.default.sign({
        userId: user.id,
        role: user.role,
    }, process.env.JWT_SECRET, {
        expiresIn: '2h',
    });
    return { token };
};
exports.loginUser = loginUser;
