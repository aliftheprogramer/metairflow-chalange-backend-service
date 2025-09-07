import { Router } from "express";
import { PropertyController } from "./property.controller";

const router = Router();

// GET /api/tenant/properties?propertyType=Condo
router.get("/", PropertyController.getAllProperties);

// GET /api/tenant/properties/uuid-of-property
router.get("/:id", PropertyController.getPropertyById);

export default router;