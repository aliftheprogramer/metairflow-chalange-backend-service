import { Router } from 'express';
import propertyRoutes from './property/property.routes';

const router = Router();

router.use('/', propertyRoutes);

export default router;
