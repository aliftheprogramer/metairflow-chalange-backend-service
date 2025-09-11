// src/api/features/role/owner/property/property.dto.ts

import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumberString,
  IsBooleanString,
  IsOptional,
  IsObject,
  ValidateNested,
  IsNumber,
  IsLatitude,
  IsLongitude,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PropertyType } from '@prisma/client';

export class AddressDto {
  @IsLatitude()
  @Type(() => Number)
  lat!: number;

  @IsLongitude()
  @Type(() => Number)
  lon!: number;

  @IsString()
  @IsNotEmpty()
  streetName!: string;

  @IsString()
  @IsNotEmpty()
  buildingName!: string;

  @IsString()
  @IsNotEmpty()
  area!: string;

  @IsString()
  @IsNotEmpty()
  town!: string;

  @IsString()
  @IsNotEmpty()
  state!: string;

  @IsString()
  @IsNotEmpty()
  country!: string;
}

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  address!: AddressDto;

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
  @IsOptional()
  price?: string;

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
  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;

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