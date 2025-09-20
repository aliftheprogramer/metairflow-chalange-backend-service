"use strict";
// src/api/features/role/admin/property/property.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDecryptedCertificate = exports.updatePropertyStatus = exports.getPropertyById = exports.getPropertiesByOwnerId = exports.getAllProperties = void 0;
const prisma_1 = __importDefault(require("../../../../core/config/prisma"));
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const encrypt_1 = require("../../../../core/utils/encrypt");
const axios_1 = __importDefault(require("axios"));
const getAllProperties = async () => {
    try {
        const properties = await prisma_1.default.property.findMany({
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
                address: true,
            },
        });
        return properties;
    }
    catch (error) {
        console.error('Error fetching all properties:', error);
        throw new errorHandler_1.ApiError(500, 'Failed to fetch all properties.');
    }
};
exports.getAllProperties = getAllProperties;
const getPropertiesByOwnerId = async (ownerId) => {
    try {
        const properties = await prisma_1.default.property.findMany({
            where: { ownerId },
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
                address: true,
            },
        });
        return properties;
    }
    catch (error) {
        console.error(`Error fetching properties for owner ${ownerId}:`, error);
        throw new errorHandler_1.ApiError(500, `Failed to fetch properties for owner ${ownerId}.`);
    }
};
exports.getPropertiesByOwnerId = getPropertiesByOwnerId;
const getPropertyById = async (propertyId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
                address: true,
            },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, 'Property not found.');
        }
        return property;
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        console.error(`Error fetching property ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, `Failed to fetch property ${propertyId}.`);
    }
};
exports.getPropertyById = getPropertyById;
const updatePropertyStatus = async (propertyId, statusDto) => {
    try {
        const { status } = statusDto;
        const updatedProperty = await prisma_1.default.property.update({
            where: { id: propertyId },
            data: { status },
            include: {
                images: true,
                owner: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
        return updatedProperty;
    }
    catch (error) {
        console.error(`Error updating status for property ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, `Failed to update status for property ${propertyId}.`);
    }
};
exports.updatePropertyStatus = updatePropertyStatus;
const getDecryptedCertificate = async (propertyId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, 'Property not found.');
        }
        if (!property.ownershipCertificateUrl || !property.ownershipCertificateIv) {
            throw new errorHandler_1.ApiError(404, 'Certificate not found for this property.');
        }
        // Download the encrypted file
        const response = await axios_1.default.get(property.ownershipCertificateUrl, {
            responseType: 'arraybuffer',
        });
        const encryptedData = Buffer.from(response.data);
        // Decrypt the file
        const decryptedData = (0, encrypt_1.decrypt)(encryptedData, property.ownershipCertificateIv);
        return decryptedData;
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        if (axios_1.default.isAxiosError(error)) {
            throw new errorHandler_1.ApiError(error.response?.status || 502, `Could not download certificate: ${error.message}`);
        }
        console.error(`Error decrypting certificate for property ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, 'Failed to get certificate.');
    }
};
exports.getDecryptedCertificate = getDecryptedCertificate;
