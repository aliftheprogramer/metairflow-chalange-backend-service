import { PropertyType } from "@prisma/client";
import { IsEnum, IsOptional } from "class-validator";

export class GetPropertiesQueryDto {
  @IsOptional()
  @IsEnum(PropertyType)
  propertyType?: PropertyType;
}