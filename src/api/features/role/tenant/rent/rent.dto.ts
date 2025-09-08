import { IsDateString, IsInt, IsNotEmpty, IsPositive, IsString } from "class-validator";

export class CreateRentDto {
  @IsNotEmpty()
  @IsDateString()
  startDate!: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  duration!: number; // Duration in days

  @IsNotEmpty()
  @IsString()
  eSignature!: string;

  @IsNotEmpty()
  @IsString()
  eMaterai!: string;
}