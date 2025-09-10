// src/api/features/role/owner/property/property.routes.ts

import { Router } from 'express';
import * as propertyController from './property.controller';
import { protect, authorize } from '../../../../core/middlewares/auth.middleware';
import { propertyUpload } from '../../../../core/utils/upload'; 

const router = Router();
router.use(protect, authorize('Owner'));
router.post(
  '/property',
  propertyUpload, 
  propertyController.createProperty
);

router.get('/properties', propertyController.getAllProperties);

router.get(
  '/property/:id',
  propertyController.getPropertyById
);

router.put(
  '/property/:id',
  propertyUpload, // <-- Gunakan middleware baru
  propertyController.updateProperty
);

router.delete(
  '/property/:id',
  propertyController.deleteProperty
);

export default router;