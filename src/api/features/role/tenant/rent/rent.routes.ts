import { Router } from "express";
import { createRent, getRentHistory } from "./rent.controller";

const router = Router();

router.post("/:propertyId", createRent);
router.get("/history", getRentHistory);

export default router;