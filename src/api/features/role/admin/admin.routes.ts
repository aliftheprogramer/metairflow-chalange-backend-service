import { Router } from 'express';
import propertyRoutes from './property/property.routes';
import userRoutes from './user/user.routes';

const router = Router();

// Middleware sudah diterapkan di dalam file `propertyRoutes` dan `userRoutes`.
// File ini hanya menggabungkan rute-rute tersebut.
router.use(propertyRoutes); // Akan menangani /api/admin/property/*
router.use('/users', userRoutes); // Akan menangani /api/admin/users/*

export default router;