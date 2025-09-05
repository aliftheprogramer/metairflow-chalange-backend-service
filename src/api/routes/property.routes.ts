import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';
import { protect, authorize } from '../middlewares/auth.middleware';
import upload from '../../utils/upload';

const router = Router();

router.post(
  '/property',
  protect,
  authorize('Owner'),
  upload.array('images', 5),
  propertyController.createProperty
);

router.get('/properties', protect, authorize('Owner'), propertyController.getAllProperties);

router.get(
  '/property/:id',
  protect,
  authorize('Owner'),
  propertyController.getPropertyById
);

router.put(
  '/property/:id',
  protect,
  authorize('Owner'),
  upload.array('images', 5),
  propertyController.updateProperty
);

router.delete(
  '/property/:id',
  protect,
  authorize('Owner'),
  propertyController.deleteProperty
);

export default router;