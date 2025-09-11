
import { Router } from 'express';
import * as propertyController from './property.controller';

const router = Router();

router.get('/', propertyController.getAllProperties);
router.get('/:id', propertyController.getPropertyById);

export default router;
