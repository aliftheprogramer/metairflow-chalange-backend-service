
import { Request, Response, NextFunction } from 'express';
import * as propertyService from './property.service';
import { ApiResponse } from '../../../core/utils/apiResponse';

export const getAllProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search } = req.query;
    const properties = await propertyService.getAllProperties(search as string | undefined);
    res.status(200).json(
      new ApiResponse(200, properties, 'Properties fetched successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const getPropertyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const property = await propertyService.getPropertyById(id);
    res.status(200).json(
      new ApiResponse(200, property, 'Property fetched successfully!')
    );
  } catch (error) {
    next(error);
  }
};
