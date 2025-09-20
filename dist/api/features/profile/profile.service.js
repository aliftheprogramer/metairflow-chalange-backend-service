"use strict";
// src/api/features/profile/profile.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = exports.getProfile = void 0;
const prisma_1 = __importDefault(require("../../core/config/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errorHandler_1 = require("../../core/utils/errorHandler");
const getProfile = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    if (!user) {
        throw new errorHandler_1.ApiError(404, 'User not found.');
    }
    return user;
};
exports.getProfile = getProfile;
const updateProfile = async (userId, data) => {
    const { name, currentPassword, newPassword } = data;
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new errorHandler_1.ApiError(404, 'User not found.');
    }
    const updateData = {};
    if (name) {
        updateData.name = name;
    }
    if (newPassword) {
        if (!currentPassword) {
            throw new errorHandler_1.ApiError(400, 'Current password is required to set a new password.');
        }
        const isPasswordValid = await bcryptjs_1.default.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            throw new errorHandler_1.ApiError(401, 'Invalid current password.');
        }
        updateData.password = await bcryptjs_1.default.hash(newPassword, 10);
    }
    // Jika tidak ada data yang diupdate, kembalikan error
    if (Object.keys(updateData).length === 0) {
        throw new errorHandler_1.ApiError(400, 'No data provided for update.');
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: updateData,
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    return updatedUser;
};
exports.updateProfile = updateProfile;
