// src/api/features/role/admin/admin.routes.ts

import { Router } from 'express';
import { protect, authorize } from '../../../core/middlewares/auth.middleware';
import propertyRoutes from './property/property.routes';
import userRoutes from './user/user.routes';

const router = Router();

// Terapkan middleware otentikasi dan otorisasi untuk semua rute admin
router.use(protect, authorize('Admin'));

// Pasang rute spesifik admin
router.use('/property', propertyRoutes);
router.use('/users', userRoutes);

export default router;