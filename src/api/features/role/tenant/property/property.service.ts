import { PropertyType } from "@prisma/client";
import prisma from '../../../../core/config/prisma';
import { ApiError } from "../../../../core/utils/errorHandler";

export const PropertyService = {
  findAll: async (propertyType?: PropertyType) => {
    const properties = await prisma.property.findMany({
      where: {
        status: "Approved",
        ...(propertyType && { propertyType }),
      },
      include: {
        images: true,
        owner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
    return properties;
  },

  findById: async (id: string) => {
    const property = await prisma.property.findFirst({
      where: {
        id,
        status: "Approved",
      },
      include: {
        images: true,
        owner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!property) {
      throw new ApiError(404, "Property not found or not available");
    }

    return property;
  },
};