"use strict";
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
exports.getPropertyById = exports.getAllProperties = void 0;
const propertyService = __importStar(require("./property.service"));
const property_dto_1 = require("./property.dto");
const class_validator_1 = require("class-validator");
const apiResponse_1 = require("../../../../core/utils/apiResponse");
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const getAllProperties = async (req, res, next) => {
    try {
        const query = new property_dto_1.GetPropertiesQueryDto();
        query.propertyType = req.query.propertyType;
        const errors = await (0, class_validator_1.validate)(query);
        if (errors.length > 0) {
            throw new errorHandler_1.ApiError(400, "Validation failed", errors);
        }
        const properties = await propertyService.findAll(query.propertyType);
        res
            .status(200)
            .json(new apiResponse_1.ApiResponse(200, properties, "Successfully retrieved all available properties"));
    }
    catch (error) {
        next(error);
    }
};
exports.getAllProperties = getAllProperties;
const getPropertyById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const property = await propertyService.findById(id);
        res
            .status(200)
            .json(new apiResponse_1.ApiResponse(200, property, "Successfully retrieved property details"));
    }
    catch (error) {
        next(error);
    }
};
exports.getPropertyById = getPropertyById;
