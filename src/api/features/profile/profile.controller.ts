import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import * as profileService from './profile.service';
import { UpdateProfileDto } from './profile.dto';
import { ApiResponse } from '../../core/utils/apiResponse';
import { ApiError } from '../../core/utils/errorHandler';

export const getMyProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // req.user.id didapat dari middleware 'protect'
    const userProfile = await profileService.getProfile(req.user!.id);
    res.status(200).json(new ApiResponse(200, userProfile, 'Profile fetched successfully!'));
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updateDto = plainToInstance(UpdateProfileDto, req.body);
    const errors = await validate(updateDto);
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }

    const updatedUser = await profileService.updateProfile(req.user!.id, updateDto);
    res.status(200).json(new ApiResponse(200, updatedUser, 'Profile updated successfully!'));
  } catch (error) {
    next(error);
  }
};