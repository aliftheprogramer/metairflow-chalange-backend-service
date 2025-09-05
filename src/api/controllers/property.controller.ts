import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreatePropertyDto } from '../dto/property.dto';
import * as propertyService from '../services/property.service';
import { ApiResponse } from '../../utils/apiResponse';
import { ApiError } from '../../utils/errorHandler';

export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const propertyDto = plainToInstance(CreatePropertyDto, req.body);
    const errors = await validate(propertyDto);
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }

    const files = req.files as Express.Multer.File[];
    const newProperty = await propertyService.createProperty(
      propertyDto,
      req.user!.id,
      files
    );

    res.status(201).json(
      new ApiResponse(201, newProperty, 'Property created successfully!')
    );
  } catch (error) {
    next(error);
  }
};