"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPropertyById = exports.getAllProperties = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../core/config/prisma"));
const errorHandler_1 = require("../../../core/utils/errorHandler");
const getAllProperties = async (searchQuery) => {
    try {
        const whereClause = {
            status: 'Approved',
        };
        if (searchQuery) {
            const searchClauses = [
                { name: { contains: searchQuery, mode: 'insensitive' } },
                { description: { contains: searchQuery, mode: 'insensitive' } },
                {
                    address: {
                        OR: [
                            { streetName: { contains: searchQuery, mode: 'insensitive' } },
                            { buildingName: { contains: searchQuery, mode: 'insensitive' } },
                            { area: { contains: searchQuery, mode: 'insensitive' } },
                            { town: { contains: searchQuery, mode: 'insensitive' } },
                            { state: { contains: searchQuery, mode: 'insensitive' } },
                            { country: { contains: searchQuery, mode: 'insensitive' } },
                        ],
                    },
                },
            ];
            // Check if the search query matches a property type
            const propertyTypes = Object.values(client_1.PropertyType);
            const matchingType = propertyTypes.find(type => type.toLowerCase() === searchQuery.toLowerCase());
            if (matchingType) {
                searchClauses.push({ propertyType: { equals: matchingType } });
            }
            whereClause.OR = searchClauses;
        }
        const properties = await prisma_1.default.property.findMany({
            where: whereClause,
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
                address: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return properties;
    }
    catch (error) {
        console.error('Error fetching properties for guest:', error);
        throw new errorHandler_1.ApiError(500, 'Failed to fetch properties.');
    }
};
exports.getAllProperties = getAllProperties;
const getPropertyById = async (propertyId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: {
                id: propertyId,
                status: 'Approved',
            },
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
                address: true,
            },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, 'Property not found or not available.');
        }
        return property;
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        console.error(`Error fetching property with ID ${propertyId} for guest:`, error);
        throw new errorHandler_1.ApiError(500, 'Failed to fetch property.');
    }
};
exports.getPropertyById = getPropertyById;
