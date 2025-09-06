import { Router } from 'express';
import * as userController from './user.controller';
import { protect, authorize } from '../../../../core/middlewares/auth.middleware';

const router = Router();
router.get('/', userController.getAllUsers, protect, authorize('Admin'));
router.get('/role/:role', userController.getUsersByRole, protect, authorize('Admin'));
router.get('/:id', userController.getUserById, protect, authorize('Admin'));

export default router;