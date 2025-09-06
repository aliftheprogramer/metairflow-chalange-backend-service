// src/api/features/profile/profile.routes.ts

import { Router } from 'express';
import * as profileController from './profile.controller';
import { protect } from '../../core/middlewares/auth.middleware';

const router = Router();

// Semua rute di sini memerlukan autentikasi
router.use(protect);

// GET /api/profile - Mendapatkan profil pengguna yang sedang login
router.get('/', profileController.getMyProfile);

// PUT /api/profile - Memperbarui profil pengguna yang sedang login
router.put('/', profileController.updateMyProfile);

export default router;