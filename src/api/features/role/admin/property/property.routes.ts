import { Router } from 'express';
import * as propertyController from './property.controller';
import { protect, authorize } from '../../../../core/middlewares/auth.middleware';

const router = Router();

// GET /api/admin/property - Get all properties
router.get(
  '/property',
  protect,
  authorize('Admin'),
  propertyController.getAllProperties
);

// GET /api/admin/property/owner/:ownerId - Get properties by owner ID
router.get(
  '/property/owner/:ownerId',
  protect,
  authorize('Admin'),
  propertyController.getPropertiesByOwnerId
);

// GET /api/admin/property/:id - Get property by ID
router.get(
  '/property/:id',
  protect,
  authorize('Admin'),
  propertyController.getPropertyById
);

// PUT /api/admin/property/:id - Update property status
router.put(
  '/property/:id',
  protect,
  authorize('Admin'),
  propertyController.updatePropertyStatus
);

export default router;
