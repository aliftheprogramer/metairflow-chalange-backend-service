// src/api/services/auth.service.ts

import prisma from '../../core/config/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { CreateUserDto, LoginUserDto } from './user.dto';
import { ApiError } from '../../core/utils/errorHandler';

export const registerUser = async (userData: CreateUserDto) => {
  const { email, password, name, role } = userData;

  if (role === 'Admin') {
    throw new ApiError(403, 'Admin registration is not allowed via this route.');
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    // Menggunakan ApiError dengan status 409 Conflict
    throw new ApiError(409, 'Email already in use.');
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return newUser;
};

export const loginUser = async (loginData: LoginUserDto) => {
  const { email, password } = loginData;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Menggunakan ApiError dengan status 401 Unauthorized
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET as string,
    {
      expiresIn: '2h',
    }
  );

  return { token };
};