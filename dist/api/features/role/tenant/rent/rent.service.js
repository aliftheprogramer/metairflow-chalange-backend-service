"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRentHistory = exports.createRent = void 0;
const prisma_1 = __importDefault(require("../../../../core/config/prisma"));
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const createRent = async (tenantId, propertyId, rentDto) => {
    const property = await prisma_1.default.property.findUnique({
        where: { id: propertyId },
    });
    if (!property) {
        throw new errorHandler_1.ApiError(404, "Property not found");
    }
    // check availability of the property
    const startDate = new Date(rentDto.startDate);
    const endDate = new Date(startDate);
    endDate.setMonth(startDate.getMonth() + rentDto.duration);
    const existingRent = await prisma_1.default.rent.findFirst({
        where: {
            propertyId: propertyId,
            OR: [
                {
                    // new rent starts in the middle of an existing rent
                    startDate: {
                        lte: startDate,
                    },
                    endDate: {
                        gte: startDate,
                    },
                },
                {
                    // new rent ends in the middle of an existing rent
                    startDate: {
                        lte: endDate,
                    },
                    endDate: {
                        gte: endDate,
                    },
                },
                {
                    // new rent ends in the middle of an existing rent
                    startDate: {
                        gte: startDate,
                    },
                    endDate: {
                        lte: endDate,
                    },
                },
            ],
        },
    });
    if (existingRent) {
        throw new errorHandler_1.ApiError(409, "Properti ini sudah disewa pada tanggal yang Anda pilih. Silakan pilih tanggal lain.");
    }
    const rentalAmount = property.price * rentDto.duration;
    const newRent = await prisma_1.default.rent.create({
        data: {
            tenantId,
            propertyId,
            startDate: startDate,
            endDate: endDate,
            duration: rentDto.duration,
            rentalAmount,
            eSignature: rentDto.eSignature,
            eMaterai: rentDto.eMaterai,
        },
    });
    return newRent;
};
exports.createRent = createRent;
const getRentHistory = async (tenantId) => {
    const rentHistory = await prisma_1.default.rent.findMany({
        where: {
            tenantId: tenantId,
        },
        include: {
            property: {
                select: {
                    name: true,
                    address: true,
                    propertyType: true,
                },
            },
        },
        orderBy: {
            startDate: "desc",
        },
    });
    if (!rentHistory) {
        throw new errorHandler_1.ApiError(404, "No rent history found for this tenant");
    }
    return rentHistory;
};
exports.getRentHistory = getRentHistory;
