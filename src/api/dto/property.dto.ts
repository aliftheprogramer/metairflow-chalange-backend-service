import {
  IsString,
  IsNotEmpty,
  IsNumberString,
  IsBooleanString,
  IsEnum,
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
      'propertyType must be one of the following values: CONDO, PENTHOUSE, APARTMENT, OFFICE, HOUSE',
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

  @IsString()
  @IsNotEmpty()
  description!: string;
}