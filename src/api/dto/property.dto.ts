import {
  IsString,
  IsNotEmpty,
  IsNumberString,
  IsBooleanString,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ListingType } from '@prisma/client';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsNotEmpty()
  propertyType!: string;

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

  @IsOptional()
  @IsEnum(ListingType)
  listingType?: ListingType;
}