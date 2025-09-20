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
exports.updateMyProfile = exports.getMyProfile = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const profileService = __importStar(require("./profile.service"));
const profile_dto_1 = require("./profile.dto");
const apiResponse_1 = require("../../core/utils/apiResponse");
const errorHandler_1 = require("../../core/utils/errorHandler");
const getMyProfile = async (req, res, next) => {
    try {
        const userProfile = await profileService.getProfile(req.user.id);
        res.status(200).json(new apiResponse_1.ApiResponse(200, userProfile, 'Profile fetched successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.getMyProfile = getMyProfile;
const updateMyProfile = async (req, res, next) => {
    try {
        const updateDto = (0, class_transformer_1.plainToInstance)(profile_dto_1.UpdateProfileDto, req.body);
        const errors = await (0, class_validator_1.validate)(updateDto);
        if (errors.length > 0) {
            return next(new errorHandler_1.ApiError(400, 'Validation failed', errors));
        }
        const updatedUser = await profileService.updateProfile(req.user.id, updateDto);
        res.status(200).json(new apiResponse_1.ApiResponse(200, updatedUser, 'Profile updated successfully!'));
    }
    catch (error) {
        next(error);
    }
};
exports.updateMyProfile = updateMyProfile;
