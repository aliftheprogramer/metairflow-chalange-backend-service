// src/api/features/role/owner/property/property.dto.ts

import {
  IsString,
  IsNotEmpty,
  IsNumberString,
  IsBooleanString,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { PropertyType } from '@prisma/client';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsEnum(PropertyType, {
    message:
      'propertyType must be one of the following values: Condo, Penthouse, Apartment, Office, House',
  })
  @IsNotEmpty()
  propertyType!: PropertyType;

  @IsNumberString()
  @IsNotEmpty()
  numberOfRooms!: string;

  @IsBooleanString()
  @IsNotEmpty()
  furnished!: string;

  @IsNumberString()
  @IsNotEmpty()
  size!: string;

  @IsNumberString()
  @IsNotEmpty()
  price!: string;

  @IsNumberString()
  @IsOptional()
  confidenceScore?: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}

export class UpdatePropertyDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  address?: string;

  @IsOptional()
  @IsEnum(PropertyType, {
    message:
      'propertyType must be one of the following values: Condo, Penthouse, Apartment, Office, House',
  })
  propertyType?: PropertyType;

  @IsOptional()
  @IsNumberString()
  numberOfRooms?: string;

  @IsOptional()
  @IsBooleanString()
  furnished?: string;

  @IsOptional()
  @IsNumberString()
  size?: string;

  @IsOptional()
  @IsNumberString()
  price?: string;

  @IsOptional()
  @IsNumberString()
  confidenceScore?: string;

  @IsOptional()
  @IsString()
  description?: string;
}