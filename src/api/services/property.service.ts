import prisma from '../../config/prisma';
import cloudinary from '../../config/cloudinary';
import { CreatePropertyDto } from '../dto/property.dto';
import { ApiError } from '../../utils/errorHandler';

// Fungsi untuk mengunggah satu file ke Cloudinary dari buffer
const uploadStream = (fileBuffer: Buffer): Promise<any> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'properties' },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );
    stream.end(fileBuffer);
  });
};

export const createProperty = async (
  propertyData: CreatePropertyDto,
  ownerId: string,
  files: Express.Multer.File[]
) => {
  if (!files || files.length === 0) {
    throw new ApiError(400, 'At least one image is required.');
  }

  try {
    const uploadPromises = files.map(file => uploadStream(file.buffer));
    const uploadResults = await Promise.all(uploadPromises);

    // Konversi tipe data dari string ke tipe yang benar
    const processedData = {
      ...propertyData,
      numberOfRooms: parseInt(propertyData.numberOfRooms, 10),
      furnished: propertyData.furnished === 'true',
      size: parseInt(propertyData.size, 10),
      price: parseFloat(propertyData.price),
    };

    const newProperty = await prisma.property.create({
      data: {
        ...processedData, // Gunakan data yang sudah diproses
        ownerId: ownerId,
        images: {
          create: uploadResults.map(result => ({
            url: result.secure_url,
          })),
        },
      },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return newProperty;
  } catch (error) {
    console.error('Error during property creation:', error);
    // Cek apakah error berasal dari konversi tipe data
    if (error instanceof TypeError || error instanceof SyntaxError) {
         throw new ApiError(400, 'Invalid data format for numeric or boolean fields.');
    }
    throw new ApiError(500, 'Failed to create property. Please try again.');
  }
};

export const getAllProperties = async (ownerId: string) => {
  try {
    const properties = await prisma.property.findMany({
      where: { ownerId },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
    return properties;
  } catch (error) {
    console.error('Error fetching properties:', error);
    throw new ApiError(500, 'Failed to fetch properties.');
  }
};

export const getPropertyById = async (propertyId: string, ownerId: string) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!property) {
      throw new ApiError(404, 'Property not found.');
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(403, 'Forbidden: You are not the owner of this property.');
    }

    return property;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error fetching property with ID ${propertyId}:`, error);
    throw new ApiError(500, 'Failed to fetch property.');
  }
};