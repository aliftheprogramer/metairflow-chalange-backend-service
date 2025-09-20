import prisma from "../../../../core/config/prisma";
import cloudinary from "../../../../core/config/cloudinary";
import { CreatePropertyDto, UpdatePropertyDto } from "./property.dto";
import { ApiError } from "../../../../core/utils/errorHandler";
import { encrypt, decrypt } from "../../../../core/utils/encrypt";
import axios from "axios";

const PREDICT_API_URL = process.env.PREDICT_API_URL_V1 || process.env.PREDICT_API_URL_V2 || process.env.PREDICT_API_URL_V3;

if (!PREDICT_API_URL) {
  throw new Error("PREDICT_API_URL must be set in the .env file.");
}

interface FlaskApiResponse {
  prediction: number[];
  confidence: number[];
  status: string;
}

const getPricePrediction = async (
  propertyData: CreatePropertyDto
): Promise<{ predictedPrice: number; confidenceScore: number }> => {
  try {
    const requestBody = {
      Size: parseInt(propertyData.size, 10),
      "Number Of Rooms": parseInt(propertyData.numberOfRooms, 10),
      Furnished: propertyData.furnished === "true" ? "Yes" : "No",
      "Property Type": propertyData.propertyType.toLowerCase(),
      City: propertyData.address.town,
      District: propertyData.address.area,
    };

    const response = await axios.post<FlaskApiResponse>(
      PREDICT_API_URL,
      requestBody
    );

    if (
      response.data &&
      response.data.status === "success" &&
      response.data.prediction.length > 0 &&
      response.data.confidence.length > 0
    ) {
      return {
        predictedPrice: response.data.prediction[0],
        confidenceScore: response.data.confidence[0],
      };
    } else {
      throw new ApiError(
        500,
        "Failed to get a valid prediction from the model."
      );
    }
  } catch (error) {
    console.error("Error calling prediction API:", error);
    if (axios.isAxiosError(error)) {
      throw new ApiError(
        error.response?.status || 502,
        `Prediction service error: ${error.message}`
      );
    }
    throw new ApiError(
      500,
      "An unexpected error occurred while fetching price prediction."
    );
  }
};
// --- Akhir Penambahan ---

const uploadStream = (fileBuffer: Buffer, folder: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: folder, resource_type: "raw" },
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
  files: { [fieldname: string]: Express.Multer.File[] }
) => {
  const imageFiles = files["images"];
  const certificateFile = files["ownershipCertificate"]?.[0];

  if (!imageFiles || imageFiles.length === 0) {
    throw new ApiError(400, "At least one image is required.");
  }

  try {
    // Panggil API prediksi untuk mendapatkan harga dan confidence score
    const { predictedPrice, confidenceScore } = await getPricePrediction(
      propertyData
    );

    const uploadPromises = imageFiles.map((file) =>
      uploadStream(file.buffer, "properties")
    );
    const uploadResults = await Promise.all(uploadPromises);

    let certificateUrl: string | undefined;
    let certificateIv: string | undefined;

    if (certificateFile) {
      const { iv, encryptedData } = encrypt(certificateFile.buffer);
      const certificateUploadResult = await uploadStream(
        encryptedData,
        "certificates"
      );
      certificateUrl = certificateUploadResult.secure_url;
      certificateIv = iv;
    }

    const newProperty = await prisma.property.create({
      data: {
        name: propertyData.name,
        propertyType: propertyData.propertyType,
        description: propertyData.description,
        owner: {
          connect: {
            id: ownerId,
          },
        },
        numberOfRooms: parseInt(propertyData.numberOfRooms, 10),
        furnished: propertyData.furnished === "true",
        size: parseInt(propertyData.size, 10),
        price: predictedPrice,
        confidenceScore: confidenceScore,
        address: {
          create: propertyData.address,
        },
        images: {
          create: uploadResults.map((result) => ({
            url: result.secure_url,
          })),
        },
        ownershipCertificateUrl: certificateUrl,
        ownershipCertificateIv: certificateIv,
      },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
        address: true,
      },
    });

    return newProperty;
  } catch (error) {
    console.error("Error during property creation:", error);
    throw new ApiError(500, "Failed to create property. Please try again.");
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
        address: true,
      },
    });
    return properties;
  } catch (error) {
    console.error("Error fetching properties:", error);
    throw new ApiError(500, "Failed to fetch properties.");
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
        address: true,
      },
    });

    if (!property) {
      throw new ApiError(404, "Property not found.");
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(
        403,
        "Forbidden: You are not the owner of this property."
      );
    }

    return property;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error fetching property with ID ${propertyId}:`, error);
    throw new ApiError(500, "Failed to fetch property.");
  }
};

export const updateProperty = async (
  propertyId: string,
  ownerId: string,
  updateData: UpdatePropertyDto,
  files?: { [fieldname: string]: Express.Multer.File[] }
) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: { images: true },
    });

    if (!property) {
      throw new ApiError(404, "Property not found.");
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(
        403,
        "Forbidden: You are not the owner of this property."
      );
    }

    const { address, ...propertyFields } = updateData;
    const dataToUpdate: any = { ...propertyFields };

    if (updateData.numberOfRooms)
      dataToUpdate.numberOfRooms = parseInt(updateData.numberOfRooms, 10);
    if (updateData.furnished !== undefined)
      dataToUpdate.furnished = updateData.furnished === "true";
    if (updateData.size) dataToUpdate.size = parseInt(updateData.size, 10);
    if (updateData.price) dataToUpdate.price = parseFloat(updateData.price);
    if (updateData.confidenceScore)
      dataToUpdate.confidenceScore = parseFloat(updateData.confidenceScore);

    if (address) {
      await prisma.propertyAddress.update({
        where: { id: property.addressId },
        data: address,
      });
    }

    if (files) {
      const imageFiles = files["images"];
      const certificateFile = files["ownershipCertificate"]?.[0];

      if (imageFiles && imageFiles.length > 0) {
        if (property.images.length > 0) {
          const publicIds = property.images.map((image) => {
            const parts = image.url.split("/");
            const publicIdWithExtension = parts.slice(-2).join("/");
            return publicIdWithExtension.substring(
              0,
              publicIdWithExtension.lastIndexOf(".")
            );
          });
          await cloudinary.api.delete_resources(publicIds);
        }

        await prisma.propertyImage.deleteMany({ where: { propertyId } });

        const uploadPromises = imageFiles.map((file) =>
          uploadStream(file.buffer, "properties")
        );
        const uploadResults = await Promise.all(uploadPromises);

        dataToUpdate.images = {
          create: uploadResults.map((result) => ({
            url: result.secure_url,
          })),
        };
      }

      if (certificateFile) {
        if (property.ownershipCertificateUrl) {
          const parts = property.ownershipCertificateUrl.split("/");
          const publicIdWithExtension = parts.slice(-2).join("/");
          const publicId = publicIdWithExtension.substring(
            0,
            publicIdWithExtension.lastIndexOf(".")
          );
          await cloudinary.api.delete_resources([publicId], {
            resource_type: "raw",
          });
        }

        const { iv, encryptedData } = encrypt(certificateFile.buffer);
        const certificateUploadResult = await uploadStream(
          encryptedData,
          "certificates"
        );
        dataToUpdate.ownershipCertificateUrl =
          certificateUploadResult.secure_url;
        dataToUpdate.ownershipCertificateIv = iv;
      }
    }

    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: dataToUpdate,
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
        address: true,
      },
    });

    return updatedProperty;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error updating property with ID ${propertyId}:`, error);
    throw new ApiError(500, "Failed to update property.");
  }
};

export const deleteProperty = async (propertyId: string, ownerId: string) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new ApiError(404, "Property not found.");
    }

    if (property.ownerId !== ownerId) {
      throw new ApiError(
        403,
        "Forbidden: You are not the owner of this property."
      );
    }

    await prisma.property.delete({
      where: { id: propertyId },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error deleting property with ID ${propertyId}:`, error);
    throw new ApiError(500, "Failed to delete property.");
  }
};

export const getDecryptedCertificate = async (
  propertyId: string,
  ownerId?: string
) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new ApiError(404, "Property not found.");
    }

    if (ownerId && property.ownerId !== ownerId) {
      throw new ApiError(
        403,
        "Forbidden: You are not the owner of this property."
      );
    }

    if (!property.ownershipCertificateUrl || !property.ownershipCertificateIv) {
      throw new ApiError(404, "Certificate not found for this property.");
    }

    const response = await axios.get(property.ownershipCertificateUrl, {
      responseType: "arraybuffer",
    });
    const encryptedData = Buffer.from(response.data);
    const decryptedData = decrypt(
      encryptedData,
      property.ownershipCertificateIv
    );

    return decryptedData;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (axios.isAxiosError(error)) {
      throw new ApiError(
        error.response?.status || 502,
        `Could not download certificate: ${error.message}`
      );
    }
    console.error(
      `Error decrypting certificate for property ${propertyId}:`,
      error
    );
    throw new ApiError(500, "Failed to get certificate.");
  }
};
