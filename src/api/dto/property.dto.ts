import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsBoolean,
  IsNumber,
  Min,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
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

  @IsInt()
  @Type(() => Number)
  @Min(1)
  numberOfRooms!: number;

  @IsBoolean()
  @Type(() => Boolean)
  furnished!: boolean;

  @IsInt()
  @Type(() => Number)
  @Min(1)
  size!: number;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price!: number;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsOptional()
  @IsEnum(ListingType)
  listingType?: ListingType;
}