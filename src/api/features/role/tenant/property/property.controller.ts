import { NextFunction, Request, Response } from "express";
import { PropertyService } from "./property.service";
import { GetPropertiesQueryDto } from "./property.dto";
import { validate } from "class-validator";
import { ApiResponse } from "../../../../core/utils/apiResponse";
import { ApiError } from "../../../../core/utils/errorHandler";

export const PropertyController = {
  getAllProperties: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const query = new GetPropertiesQueryDto();
      query.propertyType = req.query.propertyType as any;

      const errors = await validate(query);
      if (errors.length > 0) {
        throw new ApiError(400, "Validation failed", errors);
      }

      const properties = await PropertyService.findAll(query.propertyType);
      res
        .status(200)
        .json(
          new ApiResponse(
            200,
            properties,
            "Successfully retrieved all available properties"
          )
        );
    } catch (error) {
      next(error);
    }
  },

  getPropertyById: async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { id } = req.params;
      const property = await PropertyService.findById(id);
      res
        .status(200)
        .json(
          new ApiResponse(
            200,
            property,
            "Successfully retrieved property details"
          )
        );
    } catch (error) {
      next(error);
    }
  },
};