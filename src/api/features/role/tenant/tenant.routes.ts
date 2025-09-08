import { Router } from "express";
import { protect, authorize } from "../../../core/middlewares/auth.middleware";
import propertyRoutes from "./property/property.routes";
import rentRoutes from "./rent/rent.routes";

const router = Router();

router.use(protect, authorize("Tenant"));

router.use("/properties", propertyRoutes);
router.use("/rent", rentRoutes);

export default router;