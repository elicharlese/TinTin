"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = validateRequest;
const express_validator_1 = require("express-validator");
/**
 * Middleware to validate request data and return errors if validation fails
 */
function validateRequest(req, res, next) {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Request validation failed',
            details: errors.array()
        });
        return;
    }
    next();
}
exports.default = validateRequest;
//# sourceMappingURL=validation.js.map