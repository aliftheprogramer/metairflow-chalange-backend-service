// src/api/controllers/auth.controller.ts

import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { CreateUserDto, LoginUserDto } from '../dto/user.dto';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ApiResponse } from '../../utils/apiResponse';
import { ApiError } from '../../utils/errorHandler';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  const createUserDto = plainToInstance(CreateUserDto, req.body);
  const errors = await validate(createUserDto);
  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  try {
    const user = await authService.registerUser(createUserDto);
    res.status(201).json(
      new ApiResponse(201, user, 'User registered successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  const loginUserDto = plainToInstance(LoginUserDto, req.body);
  const errors = await validate(loginUserDto);

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  try {
    const data = await authService.loginUser(loginUserDto);
    res.status(200).json(
      new ApiResponse(200, data, 'Login successful!')
    );
  } catch (error) {
    next(error);
  }
};