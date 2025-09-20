"use strict";
// src/api/features/role/admin/user/user.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserById = exports.getAllUsers = void 0;
const prisma_1 = __importDefault(require("../../../../core/config/prisma"));
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const client_1 = require("@prisma/client");
const userSelection = {
    id: true,
    email: true,
    name: true,
    role: true,
    createdAt: true,
    updatedAt: true,
};
const getAllUsers = async (role) => {
    const where = {};
    if (role) {
        if (!Object.values(client_1.Role).includes(role)) {
            throw new errorHandler_1.ApiError(400, `Invalid role specified. Valid roles are: ${Object.values(client_1.Role).join(', ')}`);
        }
        where.role = role;
    }
    const users = await prisma_1.default.user.findMany({
        where,
        select: userSelection,
        orderBy: {
            createdAt: 'desc',
        },
    });
    return users;
};
exports.getAllUsers = getAllUsers;
const getUserById = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: userSelection,
    });
    if (!user) {
        throw new errorHandler_1.ApiError(404, 'User not found.');
    }
    return user;
};
exports.getUserById = getUserById;
