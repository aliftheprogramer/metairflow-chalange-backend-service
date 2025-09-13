// src/api/features/role/admin/property/property.service.ts

import prisma from '../../../../core/config/prisma';
import { ApiError } from '../../../../core/utils/errorHandler';
import { UpdatePropertyStatusDto } from './property.dto';
import { decrypt } from '../../../../core/utils/encrypt';
import axios from 'axios';

export const getAllProperties = async () => {
  try {
    const properties = await prisma.property.findMany({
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
    console.error('Error fetching all properties:', error);
    throw new ApiError(500, 'Failed to fetch all properties.');
  }
};

export const getPropertiesByOwnerId = async (ownerId: string) => {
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
    console.error(`Error fetching properties for owner ${ownerId}:`, error);
    throw new ApiError(500, `Failed to fetch properties for owner ${ownerId}.`);
  }
};

export const getPropertyById = async (propertyId: string) => {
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
      throw new ApiError(404, 'Property not found.');
    }
    return property;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error(`Error fetching property ${propertyId}:`, error);
    throw new ApiError(500, `Failed to fetch property ${propertyId}.`);
  }
};

export const updatePropertyStatus = async (
  propertyId: string,
  statusDto: UpdatePropertyStatusDto
) => {
  try {
    const { status } = statusDto;
    const updatedProperty = await prisma.property.update({
      where: { id: propertyId },
      data: { status },
      include: {
        images: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
    return updatedProperty;
  } catch (error) {
    console.error(`Error updating status for property ${propertyId}:`, error);
    throw new ApiError(500, `Failed to update status for property ${propertyId}.`);
  }
};

export const getDecryptedCertificate = async (propertyId: string) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new ApiError(404, 'Property not found.');
    }

    if (!property.ownershipCertificateUrl || !property.ownershipCertificateIv) {
      throw new ApiError(404, 'Certificate not found for this property.');
    }

    // Download the encrypted file
    const response = await axios.get(property.ownershipCertificateUrl, {
      responseType: 'arraybuffer',
    });
    const encryptedData = Buffer.from(response.data);

    // Decrypt the file
    const decryptedData = decrypt(encryptedData, property.ownershipCertificateIv);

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
    throw new ApiError(500, 'Failed to get certificate.');
  }
};
