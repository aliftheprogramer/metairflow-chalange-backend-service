import { NextFunction, Request, Response } from "express";
import { validate } from "class-validator";
import { CreateRentDto } from "./rent.dto";
import { ApiError } from "../../../../core/utils/errorHandler";
import * as rentService from "./rent.service";
import { ApiResponse } from "../../../../core/utils/apiResponse";

export const createRent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new ApiError(401, "User not authenticated");
    }
    const { propertyId } = req.params;
    const tenantId = req.user.id;

    const createRentDto = new CreateRentDto();
    createRentDto.startDate = req.body.startDate;
    createRentDto.duration = req.body.duration;
    createRentDto.eSignature = req.body.eSignature;
    createRentDto.eMaterai = req.body.eMaterai;

    const errors = await validate(createRentDto);
    if (errors.length > 0) {
      throw new ApiError(400, "Validation failed", errors);
    }

    const newRent = await rentService.createRent(
      tenantId,
      propertyId,
      createRentDto
    );

    res
      .status(201)
      .json(new ApiResponse(201, newRent, "Property rented successfully"));
  } catch (error) {
    next(error);
  }
};

export const getRentHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new ApiError(401, "User not authenticated");
    }
    const tenantId = req.user.id;
    const history = await rentService.getRentHistory(tenantId);
    res
      .status(200)
      .json(
        new ApiResponse(200, history, "Rent history retrieved successfully")
      );
  } catch (error) {
    next(error);
  }
};
