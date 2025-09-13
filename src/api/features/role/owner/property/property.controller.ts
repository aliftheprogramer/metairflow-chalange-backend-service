// src/api/features/role/owner/property/property.controller.ts

import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreatePropertyDto, UpdatePropertyDto } from './property.dto';
import * as propertyService from './property.service';
import { ApiResponse } from '../../../../core/utils/apiResponse';
import { ApiError } from '../../../../core/utils/errorHandler';

export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = req.user!.id;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    if (req.body.address && typeof req.body.address === 'string') {
      try {
        req.body.address = JSON.parse(req.body.address);
      } catch (e) {
        throw new ApiError(400, 'Invalid address format. It should be a valid JSON string.');
      }
    }

    const propertyDto = plainToInstance(CreatePropertyDto, req.body);
    const errors = await validate(propertyDto);

    if (errors.length > 0) {
      const formattedErrors = errors.map(err => ({
        property: err.property,
        constraints: err.constraints,
        children: err.children?.map(c => ({ property: c.property, constraints: c.constraints })),
      }));
      throw new ApiError(400, 'Validation failed', formattedErrors);
    }

    const newProperty = await propertyService.createProperty(
      propertyDto,
      ownerId,
      files
    );
    res.status(201).json(
      new ApiResponse(201, newProperty, 'Property created successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const getAllProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const properties = await propertyService.getAllProperties(req.user!.id);
    res.status(200).json(
      new ApiResponse(200, properties, 'Properties fetched successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const getPropertyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = req.user!.id;
    const { id } = req.params;
    const property = await propertyService.getPropertyById(id, ownerId);
    res.status(200).json(
      new ApiResponse(200, property, 'Property fetched successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    // Perbaikan Tipe: req.files adalah objek, bukan array
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    if (req.body.address && typeof req.body.address === 'string') {
      try {
        req.body.address = JSON.parse(req.body.address);
      } catch (e) {
        // Gunakan ApiError untuk konsistensi
        throw new ApiError(400, 'Invalid address format. It should be a valid JSON string.');
      }
    }

    const propertyDto = plainToInstance(UpdatePropertyDto, req.body);
    const errors = await validate(propertyDto);

    if (errors.length > 0) {
      // Gunakan ApiError untuk error validasi
      const formattedErrors = errors.map(err => ({
        property: err.property,
        constraints: err.constraints,
        children: err.children?.map(c => ({ property: c.property, constraints: c.constraints })),
      }));
      throw new ApiError(400, 'Validation failed', formattedErrors);
    }

    const updatedProperty = await propertyService.updateProperty(
      id,
      req.user!.id,
      propertyDto,
      files
    );

    res.status(200).json(
      new ApiResponse(200, updatedProperty, 'Property updated successfully!')
    );
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await propertyService.deleteProperty(id, req.user!.id);
    res.status(200).json(
      new ApiResponse(200, null, 'Property deleted successfully!')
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
    const ownerId = req.user!.id;
    const decryptedPdf = await propertyService.getDecryptedCertificate(
      id,
      ownerId
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="certificate.pdf"`);
    res.send(decryptedPdf);
  } catch (error) {
    next(error);
  }
};