import prisma from '../../core/config/prisma';
import bcrypt from 'bcryptjs';
import { UpdateProfileDto } from './profile.dto';
import { ApiError } from '../../core/utils/errorHandler';

// Fungsi untuk mendapatkan profil pengguna berdasarkan ID
export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return user;
};

// Fungsi untuk memperbarui profil pengguna
export const updateProfile = async (userId: string, data: UpdateProfileDto) => {
  const { name, currentPassword, newPassword } = data;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const updateData: { name?: string; password?: string } = {};

  // Update nama jika ada
  if (name) {
    updateData.name = name;
  }

  // Logika untuk update password
  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password.');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid current password.');
    }

    updateData.password = await bcrypt.hash(newPassword, 10);
  }

  // Jika tidak ada data yang diupdate, kembalikan error
  if (Object.keys(updateData).length === 0) {
    throw new ApiError(400, 'No data provided for update.');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};