import prisma from "../../../../core/config/prisma";
import { ApiError } from "../../../../core/utils/errorHandler";
import { CreateRentDto } from "./rent.dto";

export const createRent = async (
  tenantId: string,
  propertyId: string,
  rentDto: CreateRentDto
) => {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
  });

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  // check availability of the property
  const startDate = new Date(rentDto.startDate);
  const endDate = new Date(startDate);
  endDate.setMonth(startDate.getMonth() + rentDto.duration);

  const existingRent = await prisma.rent.findFirst({
    where: {
      propertyId: propertyId,
      OR: [
        {
          // new rent starts in the middle of an existing rent
          startDate: {
            lte: startDate,
          },
          endDate: {
            gte: startDate,
          },
        },
        {
          // new rent ends in the middle of an existing rent
          startDate: {
            lte: endDate,
          },
          endDate: {
            gte: endDate,
          },
        },
        {
          // new rent ends in the middle of an existing rent
          startDate: {
            gte: startDate,
          },
          endDate: {
            lte: endDate,
          },
        },
      ],
    },
  });

  if (existingRent) {
    throw new ApiError(
      409,
      "Properti ini sudah disewa pada tanggal yang Anda pilih. Silakan pilih tanggal lain."
    );
  }

  const rentalAmount = property.price * rentDto.duration;

  const newRent = await prisma.rent.create({
    data: {
      tenantId,
      propertyId,
      startDate: startDate,
      endDate: endDate,
      duration: rentDto.duration,
      rentalAmount,
      eSignature: rentDto.eSignature,
      eMaterai: rentDto.eMaterai,
    },
  });

  return newRent;
};

export const getRentHistory = async (tenantId: string) => {
  const rentHistory = await prisma.rent.findMany({
    where: {
      tenantId: tenantId,
    },
    include: {
      property: {
        select: {
          name: true,
          address: true,
          propertyType: true,
        },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });

  if (!rentHistory) {
    throw new ApiError(404, "No rent history found for this tenant");
  }

  return rentHistory;
};
