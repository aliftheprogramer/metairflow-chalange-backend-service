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
    // 1. Unggah semua gambar ke Cloudinary secara paralel
    const uploadPromises = files.map(file => uploadStream(file.buffer));
    const uploadResults = await Promise.all(uploadPromises);

    // 2. Buat properti dan gambar terkait dalam satu transaksi database
    const newProperty = await prisma.property.create({
      data: {
        ...propertyData,
        ownerId: ownerId,
        images: {
          create: uploadResults.map(result => ({
            url: result.secure_url, // Simpan URL aman dari Cloudinary
          })),
        },
      },
      include: {
        images: true, // Sertakan data gambar dalam respons
        owner: {
          select: { id: true, name: true, email: true }, // Sertakan info pemilik
        },
      },
    });

    return newProperty;
  } catch (error) {
    console.error('Error during property creation:', error);
    // Jika terjadi error, lempar error yang lebih informatif
    throw new ApiError(500, 'Failed to create property. Please try again.');
  }
};