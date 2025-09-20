"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDecryptedCertificate = exports.deleteProperty = exports.updateProperty = exports.getPropertyById = exports.getAllProperties = exports.createProperty = void 0;
const prisma_1 = __importDefault(require("../../../../core/config/prisma"));
const cloudinary_1 = __importDefault(require("../../../../core/config/cloudinary"));
const errorHandler_1 = require("../../../../core/utils/errorHandler");
const encrypt_1 = require("../../../../core/utils/encrypt");
const axios_1 = __importDefault(require("axios"));
const PREDICT_API_URL = process.env.PREDICT_API_URL;
if (!PREDICT_API_URL) {
    throw new Error("PREDICT_API_URL must be set in the .env file.");
}
const getPricePrediction = async (propertyData) => {
    try {
        const requestBody = {
            Size: parseInt(propertyData.size, 10),
            "Number Of Rooms": parseInt(propertyData.numberOfRooms, 10),
            Furnished: propertyData.furnished === "true" ? "Yes" : "No",
            "Property Type": propertyData.propertyType.toLowerCase(),
            City: propertyData.address.town,
            District: propertyData.address.area,
        };
        const response = await axios_1.default.post(PREDICT_API_URL, requestBody);
        if (response.data &&
            response.data.status === "success" &&
            response.data.prediction.length > 0 &&
            response.data.confidence.length > 0) {
            return {
                predictedPrice: response.data.prediction[0],
                confidenceScore: response.data.confidence[0],
            };
        }
        else {
            throw new errorHandler_1.ApiError(500, "Failed to get a valid prediction from the model.");
        }
    }
    catch (error) {
        console.error("Error calling prediction API:", error);
        if (axios_1.default.isAxiosError(error)) {
            throw new errorHandler_1.ApiError(error.response?.status || 502, `Prediction service error: ${error.message}`);
        }
        throw new errorHandler_1.ApiError(500, "An unexpected error occurred while fetching price prediction.");
    }
};
// --- Akhir Penambahan ---
const uploadStream = (fileBuffer, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary_1.default.uploader.upload_stream({ folder: folder, resource_type: "raw" }, (error, result) => {
            if (result) {
                resolve(result);
            }
            else {
                reject(error);
            }
        });
        stream.end(fileBuffer);
    });
};
const createProperty = async (propertyData, ownerId, files) => {
    const imageFiles = files["images"];
    const certificateFile = files["ownershipCertificate"]?.[0];
    if (!imageFiles || imageFiles.length === 0) {
        throw new errorHandler_1.ApiError(400, "At least one image is required.");
    }
    try {
        // Panggil API prediksi untuk mendapatkan harga dan confidence score
        const { predictedPrice, confidenceScore } = await getPricePrediction(propertyData);
        const uploadPromises = imageFiles.map((file) => uploadStream(file.buffer, "properties"));
        const uploadResults = await Promise.all(uploadPromises);
        let certificateUrl;
        let certificateIv;
        if (certificateFile) {
            const { iv, encryptedData } = (0, encrypt_1.encrypt)(certificateFile.buffer);
            const certificateUploadResult = await uploadStream(encryptedData, "certificates");
            certificateUrl = certificateUploadResult.secure_url;
            certificateIv = iv;
        }
        const newProperty = await prisma_1.default.property.create({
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
    }
    catch (error) {
        console.error("Error during property creation:", error);
        throw new errorHandler_1.ApiError(500, "Failed to create property. Please try again.");
    }
};
exports.createProperty = createProperty;
const getAllProperties = async (ownerId) => {
    try {
        const properties = await prisma_1.default.property.findMany({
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
    }
    catch (error) {
        console.error("Error fetching properties:", error);
        throw new errorHandler_1.ApiError(500, "Failed to fetch properties.");
    }
};
exports.getAllProperties = getAllProperties;
const getPropertyById = async (propertyId, ownerId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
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
            throw new errorHandler_1.ApiError(404, "Property not found.");
        }
        if (property.ownerId !== ownerId) {
            throw new errorHandler_1.ApiError(403, "Forbidden: You are not the owner of this property.");
        }
        return property;
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        console.error(`Error fetching property with ID ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, "Failed to fetch property.");
    }
};
exports.getPropertyById = getPropertyById;
const updateProperty = async (propertyId, ownerId, updateData, files) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
            include: { images: true },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, "Property not found.");
        }
        if (property.ownerId !== ownerId) {
            throw new errorHandler_1.ApiError(403, "Forbidden: You are not the owner of this property.");
        }
        const { address, ...propertyFields } = updateData;
        const dataToUpdate = { ...propertyFields };
        if (updateData.numberOfRooms)
            dataToUpdate.numberOfRooms = parseInt(updateData.numberOfRooms, 10);
        if (updateData.furnished !== undefined)
            dataToUpdate.furnished = updateData.furnished === "true";
        if (updateData.size)
            dataToUpdate.size = parseInt(updateData.size, 10);
        if (updateData.price)
            dataToUpdate.price = parseFloat(updateData.price);
        if (updateData.confidenceScore)
            dataToUpdate.confidenceScore = parseFloat(updateData.confidenceScore);
        if (address) {
            await prisma_1.default.propertyAddress.update({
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
                        return publicIdWithExtension.substring(0, publicIdWithExtension.lastIndexOf("."));
                    });
                    await cloudinary_1.default.api.delete_resources(publicIds);
                }
                await prisma_1.default.propertyImage.deleteMany({ where: { propertyId } });
                const uploadPromises = imageFiles.map((file) => uploadStream(file.buffer, "properties"));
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
                    const publicId = publicIdWithExtension.substring(0, publicIdWithExtension.lastIndexOf("."));
                    await cloudinary_1.default.api.delete_resources([publicId], {
                        resource_type: "raw",
                    });
                }
                const { iv, encryptedData } = (0, encrypt_1.encrypt)(certificateFile.buffer);
                const certificateUploadResult = await uploadStream(encryptedData, "certificates");
                dataToUpdate.ownershipCertificateUrl =
                    certificateUploadResult.secure_url;
                dataToUpdate.ownershipCertificateIv = iv;
            }
        }
        const updatedProperty = await prisma_1.default.property.update({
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
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        console.error(`Error updating property with ID ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, "Failed to update property.");
    }
};
exports.updateProperty = updateProperty;
const deleteProperty = async (propertyId, ownerId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, "Property not found.");
        }
        if (property.ownerId !== ownerId) {
            throw new errorHandler_1.ApiError(403, "Forbidden: You are not the owner of this property.");
        }
        await prisma_1.default.property.delete({
            where: { id: propertyId },
        });
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        console.error(`Error deleting property with ID ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, "Failed to delete property.");
    }
};
exports.deleteProperty = deleteProperty;
const getDecryptedCertificate = async (propertyId, ownerId) => {
    try {
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
        });
        if (!property) {
            throw new errorHandler_1.ApiError(404, "Property not found.");
        }
        if (ownerId && property.ownerId !== ownerId) {
            throw new errorHandler_1.ApiError(403, "Forbidden: You are not the owner of this property.");
        }
        if (!property.ownershipCertificateUrl || !property.ownershipCertificateIv) {
            throw new errorHandler_1.ApiError(404, "Certificate not found for this property.");
        }
        const response = await axios_1.default.get(property.ownershipCertificateUrl, {
            responseType: "arraybuffer",
        });
        const encryptedData = Buffer.from(response.data);
        const decryptedData = (0, encrypt_1.decrypt)(encryptedData, property.ownershipCertificateIv);
        return decryptedData;
    }
    catch (error) {
        if (error instanceof errorHandler_1.ApiError) {
            throw error;
        }
        if (axios_1.default.isAxiosError(error)) {
            throw new errorHandler_1.ApiError(error.response?.status || 502, `Could not download certificate: ${error.message}`);
        }
        console.error(`Error decrypting certificate for property ${propertyId}:`, error);
        throw new errorHandler_1.ApiError(500, "Failed to get certificate.");
    }
};
exports.getDecryptedCertificate = getDecryptedCertificate;
