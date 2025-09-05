import prisma from '../../../../core/config/prisma';
import cloudinary from '../../../../core/config/cloudinary';
import { CreatePropertyDto, UpdatePropertyDto } from './property.dto';
import { ApiError } from '../../../../core/utils/errorHandler';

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

export const updateProperty = async (
  propertyId: string,
  ownerId: string,
  updateData: UpdatePropertyDto,
  files?: Express.Multer.File[] // Tambahkan parameter files
) => {
  try {
    // Pertama, verifikasi bahwa properti ada dan dimiliki oleh pengguna
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: { images: true }, // Sertakan gambar yang ada
    });

    if (!property) {
      throw new ApiError(404, 'Property not found.');
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(403, 'Forbidden: You are not the owner of this property.');
    }

    // Proses dan konversi data teks yang masuk jika ada
    const processedData: { [key: string]: any } = {};
    if (updateData.name) processedData.name = updateData.name;
    if (updateData.address) processedData.address = updateData.address;
    if (updateData.propertyType) processedData.propertyType = updateData.propertyType;
    if (updateData.description) processedData.description = updateData.description;
    if (updateData.numberOfRooms) processedData.numberOfRooms = parseInt(updateData.numberOfRooms, 10);
    if (updateData.furnished !== undefined) processedData.furnished = updateData.furnished === 'true';
    if (updateData.size) processedData.size = parseInt(updateData.size, 10);
    if (updateData.price) processedData.price = parseFloat(updateData.price);

    // Jika ada file baru yang diunggah, proses file tersebut
    if (files && files.length > 0) {
      // 1. Hapus gambar lama dari Cloudinary
      if (property.images.length > 0) {
        const publicIds = property.images.map(image => {
          const parts = image.url.split('/');
          const publicIdWithExtension = parts.slice(-2).join('/');
          return publicIdWithExtension.substring(0, publicIdWithExtension.lastIndexOf('.'));
        });
        await cloudinary.api.delete_resources(publicIds);
      }

      // 2. Hapus record gambar lama dari database
      await prisma.propertyImage.deleteMany({ where: { propertyId } });

      // 3. Unggah gambar baru
      const uploadPromises = files.map(file => uploadStream(file.buffer));
      const uploadResults = await Promise.all(uploadPromises);

      // 4. Tambahkan data gambar baru untuk dibuat di database
      processedData.images = {
        create: uploadResults.map(result => ({
          url: result.secure_url,
        })),
      };
    }

    // Lakukan pembaruan
    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: processedData,
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return updatedProperty;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error updating property with ID ${propertyId}:`, error);
    throw new ApiError(500, 'Failed to update property.');
  }
};

export const deleteProperty = async (propertyId: string, ownerId: string) => {
  try {
    // Verifikasi kepemilikan sebelum menghapus
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new ApiError(404, 'Property not found.');
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(403, 'Forbidden: You are not the owner of this property.');
    }

    // Hapus properti. Gambar di Cloudinary tidak dihapus di sini,
    // namun record gambar di database akan terhapus karena onDelete: Cascade.
    await prisma.property.delete({
      where: { id: propertyId },
    });

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error deleting property with ID ${propertyId}:`, error);
    throw new ApiError(500, 'Failed to delete property.');
  }
};