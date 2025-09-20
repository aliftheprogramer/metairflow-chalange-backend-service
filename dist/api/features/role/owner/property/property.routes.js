"use strict";
// src/api/features/role/owner/property/property.routes.ts
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const property_controller_1 = require("./property.controller");
const auth_middleware_1 = require("../../../../core/middlewares/auth.middleware");
const upload_1 = require("../../../../core/utils/upload");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect, (0, auth_middleware_1.authorize)('Owner'));
router.post('/property', upload_1.propertyUpload, property_controller_1.createProperty);
router.get('/properties', property_controller_1.getAllProperties);
router.get('/property/:id', property_controller_1.getPropertyById);
router.put('/property/:id', upload_1.propertyUpload, property_controller_1.updateProperty);
router.delete('/property/:id', property_controller_1.deleteProperty);
router.get('/property/:id/certificate', property_controller_1.getCertificate);
exports.default = router;
