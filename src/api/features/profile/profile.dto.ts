// src/api/features/profile/profile.dto.ts

import { IsString, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Name cannot be empty.' })
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Current password is required to change password.' })
  currentPassword?: string;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'New password must be at least 6 characters long.' })
  newPassword?: string;
}