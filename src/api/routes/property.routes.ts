import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';
import { protect, authorize } from '../middlewares/auth.middleware';
import upload from '../../utils/upload';

const router = Router();

router.post(
  '/property',
  protect,
  authorize('OWNER'),
  upload.array('images', 5),
  propertyController.createProperty
);

router.get(
  '/properties',
  protect,
  authorize('OWNER'),
  propertyController.getAllProperties
);
router.get(
  '/property/:id',
  protect,
  authorize('OWNER'),
  propertyController.getPropertyById
);

export default router;