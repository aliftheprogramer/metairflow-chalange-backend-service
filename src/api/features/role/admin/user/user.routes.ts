// src/api/features/role/admin/user/user.routes.ts

import { Router } from 'express';
import * as userController from './user.controller';
import { protect, authorize } from '../../../../core/middlewares/auth.middleware';

const router = Router();

router.use(protect, authorize('Admin'));
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);

export default router;