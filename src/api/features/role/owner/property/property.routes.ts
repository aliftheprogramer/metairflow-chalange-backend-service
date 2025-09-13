// src/api/features/role/owner/property/property.routes.ts

import { Router } from 'express';
import {
  createProperty,
  getAllProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  getCertificate,
} from './property.controller';
import { protect, authorize } from '../../../../core/middlewares/auth.middleware';
import { propertyUpload } from '../../../../core/utils/upload'; 

const router = Router();
router.use(protect, authorize('Owner'));
router.post(
  '/property',
  propertyUpload, 
  createProperty
);

router.get('/properties', getAllProperties);

router.get(
  '/property/:id',
  getPropertyById
);

router.put(
  '/property/:id',
  propertyUpload, // <-- Gunakan middleware baru
  updateProperty
);

router.delete(
  '/property/:id',
  deleteProperty
);
router.get('/:id/certificate', getCertificate);

export default router;