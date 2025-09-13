// src/api/features/role/admin/property/property.routes.ts

import { Router } from "express";
import * as propertyController from "./property.controller";
import {
  protect,
  authorize,
} from "../../../../core/middlewares/auth.middleware";

const router = Router();
router.use(protect, authorize("Admin"));

router.get("/", propertyController.getAllProperties);
router.get("/owner/:ownerId", propertyController.getPropertiesByOwnerId);

router.get("/:id", propertyController.getPropertyById);

router.put("/:id", propertyController.updatePropertyStatus);

router.get('/:id/certificate', propertyController.getCertificate);

export default router;
