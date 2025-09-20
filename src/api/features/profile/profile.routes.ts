// src/api/features/profile/profile.routes.ts

import { Router } from 'express';
import * as profileController from './profile.controller';
import { protect } from '../../core/middlewares/auth.middleware';

const router = Router();

router.use(protect);

router.get('/', profileController.getMyProfile);

router.put('/', profileController.updateMyProfile);

export default router;