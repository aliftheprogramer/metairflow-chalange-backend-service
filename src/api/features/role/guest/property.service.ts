import { PropertyType } from '@prisma/client';
import prisma from '../../../core/config/prisma';
import { ApiError } from '../../../core/utils/errorHandler';


export const getAllProperties = async (searchQuery?: string) => {
  try {
    const whereClause: any = {
      status: 'Approved',
    };

    if (searchQuery) {
      const searchClauses: any[] = [
        { name: { contains: searchQuery, mode: 'insensitive' } },
        { description: { contains: searchQuery, mode: 'insensitive' } },
        {
          address: {
            OR: [
              { streetName: { contains: searchQuery, mode: 'insensitive' } },
              { buildingName: { contains: searchQuery, mode: 'insensitive' } },
              { area: { contains: searchQuery, mode: 'insensitive' } },
              { town: { contains: searchQuery, mode: 'insensitive' } },
              { state: { contains: searchQuery, mode: 'insensitive' } },
              { country: { contains: searchQuery, mode: 'insensitive' } },
            ],
          },
        },
      ];

      // Check if the search query matches a property type
      const propertyTypes = Object.values(PropertyType);
      const matchingType = propertyTypes.find(
        type => type.toLowerCase() === searchQuery.toLowerCase()
      );
      if (matchingType) {
        searchClauses.push({ propertyType: { equals: matchingType } });
      }

      whereClause.OR = searchClauses;
    }

    const properties = await prisma.property.findMany({
      where: whereClause,
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
        address: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return properties;
  } catch (error) {
    console.error('Error fetching properties for guest:', error);
    throw new ApiError(500, 'Failed to fetch properties.');
  }
};

export const getPropertyById = async (propertyId: string) => {
  try {
    const property = await prisma.property.findUnique({
      where: {
        id: propertyId,
        status: 'Approved',
      },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
        address: true,
      },
    });

    if (!property) {
      throw new ApiError(404, 'Property not found or not available.');
    }

    return property;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error fetching property with ID ${propertyId} for guest:`, error);
    throw new ApiError(500, 'Failed to fetch property.');
  }
};
