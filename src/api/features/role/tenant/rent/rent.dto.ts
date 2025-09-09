import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from "class-validator";

export class CreateRentDto {
  @IsNotEmpty()
  @IsDateString()
  startDate!: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  duration!: number; // Duration in days

  @IsOptional()
  @IsString()
  eSignature?: string;

  @IsOptional()
  @IsString()
  eMaterai?: string;
}