"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findById = exports.findAll = void 0;
const prisma_1 = __importDefault(require("../../../../core/config/prisma"));
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const findAll = async (propertyType) => {
    const properties = await prisma_1.default.property.findMany({
        where: {
            status: "Approved",
            ...(propertyType && { propertyType }),
        },
        include: {
            images: true,
            owner: {
                select: {
                    name: true,
                    email: true,
                },
            },
            address: true,
        },
    });
    return properties;
};
exports.findAll = findAll;
const findById = async (id) => {
    const property = await prisma_1.default.property.findFirst({
        where: {
            id,
            status: "Approved",
        },
        include: {
            images: true,
            owner: {
                select: {
                    name: true,
                    email: true,
                },
            },
            address: true,
        },
    });
    if (!property) {
        throw new errorHandler_1.ApiError(404, "Property not found or not available");
    }
    return property;
};
exports.findById = findById;
