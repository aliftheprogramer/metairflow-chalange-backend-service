import { Request, Response, NextFunction } from 'express';
import * as userService from './user.service';
import { ApiResponse } from '../../../../core/utils/apiResponse';
import { Role } from '@prisma/client';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json(new ApiResponse(200, users, 'All users fetched successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await userService.getUserById(id);
    res.status(200).json(new ApiResponse(200, user, 'User fetched successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getUsersByRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role } = req.params;
    const users = await userService.getUsersByRole(role as Role);
    res.status(200).json(new ApiResponse(200, users, `Users with role '${role}' fetched successfully.`));
  } catch (error) {
    next(error);
  }
};