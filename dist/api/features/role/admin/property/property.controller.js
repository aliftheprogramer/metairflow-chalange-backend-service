"use strict";
// src/api/features/role/admin/property/property.controller.ts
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
exports.getCertificate = exports.updatePropertyStatus = exports.getPropertyById = exports.getPropertiesByOwnerId = exports.getAllProperties = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const propertyService = __importStar(require("./property.service"));
const apiResponse_1 = require("../../../../core/utils/apiResponse");
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const property_dto_1 = require("./property.dto");
const getAllProperties = async (req, res, next) => {
    try {
        const properties = await propertyService.getAllProperties();
        res.status(200).json(new apiResponse_1.ApiResponse(200, properties, 'All properties fetched successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.getAllProperties = getAllProperties;
const getPropertiesByOwnerId = async (req, res, next) => {
    try {
        const { ownerId } = req.params;
        const properties = await propertyService.getPropertiesByOwnerId(ownerId);
        res.status(200).json(new apiResponse_1.ApiResponse(200, properties, `Properties for owner ${ownerId} fetched successfully!`));
    }
    catch (error) {
        next(error);
    }
};
exports.getPropertiesByOwnerId = getPropertiesByOwnerId;
const getPropertyById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const property = await propertyService.getPropertyById(id);
        res.status(200).json(new apiResponse_1.ApiResponse(200, property, 'Property fetched successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.getPropertyById = getPropertyById;
const updatePropertyStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!req.body || Object.keys(req.body).length === 0) {
            return next(new errorHandler_1.ApiError(400, 'Request body is missing or empty.'));
        }
        const statusDto = (0, class_transformer_1.plainToInstance)(property_dto_1.UpdatePropertyStatusDto, req.body);
        const errors = await (0, class_validator_1.validate)(statusDto);
        if (errors.length > 0) {
            return next(new errorHandler_1.ApiError(400, 'Validation failed', errors));
        }
        const updatedProperty = await propertyService.updatePropertyStatus(id, statusDto);
        res.status(200).json(new apiResponse_1.ApiResponse(200, updatedProperty, 'Property status updated successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.updatePropertyStatus = updatePropertyStatus;
const getCertificate = async (req, res, next) => {
    try {
        const { id } = req.params;
        const decryptedPdf = await propertyService.getDecryptedCertificate(id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="certificate.pdf"`);
        res.send(decryptedPdf);
    }
    catch (error) {
        next(error);
    }
};
exports.getCertificate = getCertificate;
