"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rent_controller_1 = require("./rent.controller");
const router = (0, express_1.Router)();
router.post("/:propertyId", rent_controller_1.createRent);
router.get("/history", rent_controller_1.getRentHistory);
exports.default = router;
