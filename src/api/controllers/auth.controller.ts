// src/api/controllers/auth.controller.ts

import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { CreateUserDto, LoginUserDto } from '../dto/user.dto';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

export const register = async (req: Request, res: Response) => {
  const createUserDto = plainToInstance(CreateUserDto, req.body);
  const errors = await validate(createUserDto);
  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.map(err => ({
        property: err.property,
        constraints: err.constraints,
      })),
    });
  }

  try {
    const user = await authService.registerUser(createUserDto);
    res.status(201).json({ message: 'User registered successfully!', user });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred.' });
    }
  }
};

export const login = async (req: Request, res: Response) => {
  const loginUserDto = plainToInstance(LoginUserDto, req.body);
  const errors = await validate(loginUserDto);

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.map(err => ({
        property: err.property,
        constraints: err.constraints,
      })),
    });
  }

  try {
    const { token } = await authService.loginUser(loginUserDto);
    res.status(200).json({ message: 'Login successful!', token });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred.' });
    }
  }
};