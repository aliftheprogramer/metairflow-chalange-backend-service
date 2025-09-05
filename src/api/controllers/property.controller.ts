import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreatePropertyDto } from '../dto/property.dto';
import * as propertyService from '../services/property.service';

export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const propertyDto = plainToInstance(CreatePropertyDto, req.body);
    const errors = await validate(propertyDto);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    const files = req.files as Express.Multer.File[];
    const newProperty = await propertyService.createProperty(
      propertyDto,
      req.user!.id, 
      files
    );

    res.status(201).json({
      message: 'Property created successfully!',
      data: newProperty,
    });
  } catch (error) {
    next(error); 
  }
};