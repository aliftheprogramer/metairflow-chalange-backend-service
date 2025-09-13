// src/api/features/role/admin/property/property.controller.ts

import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import * as propertyService from './property.service';
import { ApiResponse } from '../../../../core/utils/apiResponse';
import { ApiError } from '../../../../core/utils/errorHandler';
import { UpdatePropertyStatusDto } from './property.dto';

export const getAllProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const properties = await propertyService.getAllProperties();
    res.status(200).json(
      new ApiResponse(200, properties, 'All properties fetched successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const getPropertiesByOwnerId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ownerId } = req.params;
    const properties = await propertyService.getPropertiesByOwnerId(ownerId);
    res.status(200).json(
      new ApiResponse(200, properties, `Properties for owner ${ownerId} fetched successfully!`)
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

export const updatePropertyStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError(400, 'Request body is missing or empty.'));
    }

    const statusDto = plainToInstance(UpdatePropertyStatusDto, req.body);
    const errors = await validate(statusDto);
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }

    const updatedProperty = await propertyService.updatePropertyStatus(
      id,
      statusDto
    );

    res.status(200).json(
      new ApiResponse(200, updatedProperty, 'Property status updated successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const getCertificate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const decryptedPdf = await propertyService.getDecryptedCertificate(id);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="certificate.pdf"`);
    res.send(decryptedPdf);
  } catch (error) {
    next(error);
  }
};
