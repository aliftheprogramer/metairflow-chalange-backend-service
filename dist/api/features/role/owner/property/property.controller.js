"use strict";
// src/api/features/role/owner/property/property.controller.ts
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCertificate = exports.deleteProperty = exports.updateProperty = exports.getPropertyById = exports.getAllProperties = exports.createProperty = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const property_dto_1 = require("./property.dto");
const propertyService = __importStar(require("./property.service"));
const apiResponse_1 = require("../../../../core/utils/apiResponse");
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const createProperty = async (req, res, next) => {
    try {
        const ownerId = req.user.id;
        const files = req.files;
        if (req.body.address && typeof req.body.address === 'string') {
            try {
                req.body.address = JSON.parse(req.body.address);
            }
            catch (e) {
                throw new errorHandler_1.ApiError(400, 'Invalid address format. It should be a valid JSON string.');
            }
        }
        const propertyDto = (0, class_transformer_1.plainToInstance)(property_dto_1.CreatePropertyDto, req.body);
        const errors = await (0, class_validator_1.validate)(propertyDto);
        if (errors.length > 0) {
            const formattedErrors = errors.map(err => ({
                property: err.property,
                constraints: err.constraints,
                children: err.children?.map(c => ({ property: c.property, constraints: c.constraints })),
            }));
            throw new errorHandler_1.ApiError(400, 'Validation failed', formattedErrors);
        }
        const newProperty = await propertyService.createProperty(propertyDto, ownerId, files);
        res.status(201).json(new apiResponse_1.ApiResponse(201, newProperty, 'Property created successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.createProperty = createProperty;
const getAllProperties = async (req, res, next) => {
    try {
        const properties = await propertyService.getAllProperties(req.user.id);
        res.status(200).json(new apiResponse_1.ApiResponse(200, properties, 'Properties fetched successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.getAllProperties = getAllProperties;
const getPropertyById = async (req, res, next) => {
    try {
        const ownerId = req.user.id;
        const { id } = req.params;
        const property = await propertyService.getPropertyById(id, ownerId);
        res.status(200).json(new apiResponse_1.ApiResponse(200, property, 'Property fetched successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.getPropertyById = getPropertyById;
const updateProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const files = req.files;
        if (req.body.address && typeof req.body.address === 'string') {
            try {
                req.body.address = JSON.parse(req.body.address);
            }
            catch (e) {
                throw new errorHandler_1.ApiError(400, 'Invalid address format. It should be a valid JSON string.');
            }
        }
        const propertyDto = (0, class_transformer_1.plainToInstance)(property_dto_1.UpdatePropertyDto, req.body);
        const errors = await (0, class_validator_1.validate)(propertyDto);
        if (errors.length > 0) {
            const formattedErrors = errors.map(err => ({
                property: err.property,
                constraints: err.constraints,
                children: err.children?.map(c => ({ property: c.property, constraints: c.constraints })),
            }));
            throw new errorHandler_1.ApiError(400, 'Validation failed', formattedErrors);
        }
        const updatedProperty = await propertyService.updateProperty(id, req.user.id, propertyDto, files);
        res.status(200).json(new apiResponse_1.ApiResponse(200, updatedProperty, 'Property updated successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.updateProperty = updateProperty;
const deleteProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        await propertyService.deleteProperty(id, req.user.id);
        res.status(200).json(new apiResponse_1.ApiResponse(200, null, 'Property deleted successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.deleteProperty = deleteProperty;
const getCertificate = async (req, res, next) => {
    try {
        const { id } = req.params;
        const ownerId = req.user.id;
        const decryptedPdf = await propertyService.getDecryptedCertificate(id, ownerId);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="certificate.pdf"`);
        res.send(decryptedPdf);
    }
    catch (error) {
        next(error);
    }
};
exports.getCertificate = getCertificate;
