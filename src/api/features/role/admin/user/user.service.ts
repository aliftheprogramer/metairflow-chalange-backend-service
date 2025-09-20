// src/api/features/role/admin/user/user.service.ts

import prisma from '../../../../core/config/prisma';
import { ApiError } from '../../../../core/utils/errorHandler';
import { Role } from '@prisma/client';

const userSelection = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};
export const getAllUsers = async (role?: Role) => {
  const where: { role?: Role } = {};

  if (role) {
    if (!Object.values(Role).includes(role)) {
      throw new ApiError(400, `Invalid role specified. Valid roles are: ${Object.values(Role).join(', ')}`);
    }
    where.role = role;
  }

  const users = await prisma.user.findMany({
    where, 
    select: userSelection,
    orderBy: {
      createdAt: 'desc',
    },
  });
  return users;
};

export const getUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelection,
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return user;
};