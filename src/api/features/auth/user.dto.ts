// src/api/features/auth/user.dto.ts
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  IsEnum,
} from 'class-validator';
import { Role } from '@prisma/client';

// DTO untuk registrasi pengguna baru
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password!: string;

  @IsEnum(Role, {
    message: 'Role must be one of the following values: Tenant, Owner, Admin',
  })
  @IsNotEmpty()
  role!: Role;
}

// DTO untuk login pengguna
export class LoginUserDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}