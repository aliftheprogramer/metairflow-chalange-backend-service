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

export const getAllUsers = async () => {
  const users = await prisma.user.findMany({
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

export const getUsersByRole = async (role: Role) => {
  if (!Object.values(Role).includes(role)) {
    throw new ApiError(400, `Invalid role specified. Valid roles are: ${Object.values(Role).join(', ')}`);
  }

  const users = await prisma.user.findMany({
    where: { role: role },
    select: userSelection,
    orderBy: {
      createdAt: 'desc',
    },
  });

  return users;
};