"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../../core/middlewares/auth.middleware");
const property_routes_1 = __importDefault(require("./property/property.routes"));
const rent_routes_1 = __importDefault(require("./rent/rent.routes"));
const router = (0, express_1.Router)();
router.use(auth_middleware_1.protect, (0, auth_middleware_1.authorize)("Tenant"));
router.use("/properties", property_routes_1.default);
router.use("/rent", rent_routes_1.default);
exports.default = router;
