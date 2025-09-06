// src/api/features/role/admin/user/user.controller.ts

import { Request, Response, NextFunction } from 'express';
import * as userService from './user.service';
import { ApiResponse } from '../../../../core/utils/apiResponse';
import { Role } from '@prisma/client';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Ambil 'role' dari query string
    const { role } = req.query;
    const users = await userService.getAllUsers(role as Role | undefined);
    
    let message = 'All users fetched successfully.';
    if (role) {
      message = `Users with role '${role}' fetched successfully.`;
    }

    res.status(200).json(new ApiResponse(200, users, message));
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