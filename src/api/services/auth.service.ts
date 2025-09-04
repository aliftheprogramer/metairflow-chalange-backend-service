// src/api/services/auth.service.ts

import prisma from '../../config/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '@prisma/client';

export const registerUser = async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
  const { email, password, name, role } = userData;
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('Email already in use.');
  }
  const hashedPassword = await bcrypt.hash(password, 10); 

  const newUser = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role, 
    },
  });

  
  const { password: _, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};


export const loginUser = async (loginData: Pick<User, 'email' | 'password'>) => {
  const { email, password } = loginData;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error('Invalid email or password.'); 
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password.'); 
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