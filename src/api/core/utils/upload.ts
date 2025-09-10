// src/utils/upload.ts

import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { ApiError } from './errorHandler';

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Invalid file type. Only JPG, PNG, and JPEG images are allowed.'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 15, // limit 15MB
  },
});

export const propertyUpload = upload.fields([
  { name: 'images', maxCount: 5 },
  { name: 'ownershipCertificate', maxCount: 1 }
]);

export default upload;