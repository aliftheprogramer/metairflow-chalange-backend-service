// src/api/features/role/admin/property/property.dto.ts

import { IsEnum, IsNotEmpty } from 'class-validator';
import { PropertyStatus } from '@prisma/client';

export class UpdatePropertyStatusDto {
  @IsEnum(PropertyStatus, {
    message: `status must be one of the following values: ${Object.values(
      PropertyStatus
    ).join(', ')}`,
  })
  @IsNotEmpty()
  status!: PropertyStatus;
}
