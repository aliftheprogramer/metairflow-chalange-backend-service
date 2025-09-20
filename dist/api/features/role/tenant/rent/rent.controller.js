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
exports.getRentHistory = exports.createRent = void 0;
const class_validator_1 = require("class-validator");
const rent_dto_1 = require("./rent.dto");
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const rentService = __importStar(require("./rent.service"));
const apiResponse_1 = require("../../../../core/utils/apiResponse");
const createRent = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.ApiError(401, "User not authenticated");
        }
        const { propertyId } = req.params;
        const tenantId = req.user.id;
        const createRentDto = new rent_dto_1.CreateRentDto();
        createRentDto.startDate = req.body.startDate;
        createRentDto.duration = req.body.duration;
        createRentDto.eSignature = req.body.eSignature;
        createRentDto.eMaterai = req.body.eMaterai;
        const errors = await (0, class_validator_1.validate)(createRentDto);
        if (errors.length > 0) {
            throw new errorHandler_1.ApiError(400, "Validation failed", errors);
        }
        const newRent = await rentService.createRent(tenantId, propertyId, createRentDto);
        res
            .status(201)
            .json(new apiResponse_1.ApiResponse(201, newRent, "Property rented successfully"));
    }
    catch (error) {
        next(error);
    }
};
exports.createRent = createRent;
const getRentHistory = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.ApiError(401, "User not authenticated");
        }
        const tenantId = req.user.id;
        const history = await rentService.getRentHistory(tenantId);
        res
            .status(200)
            .json(new apiResponse_1.ApiResponse(200, history, "Rent history retrieved successfully"));
    }
    catch (error) {
        next(error);
    }
};
exports.getRentHistory = getRentHistory;
