"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const supabase_1 = require("@/utils/supabase");
const logger_1 = require("@/utils/logger");
const errorHandler_1 = require("@/middleware/errorHandler");
const router = (0, express_1.Router)();
exports.authRoutes = router;
/**
 * Sign up new user
 */
router.post('/signup', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            error: 'Email and password are required',
        });
    }
    const { data, error } = await supabase_1.supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                firstName,
                lastName,
            },
        },
    });
    if (error) {
        logger_1.logger.error('Signup error', { error: error.message, email });
        return res.status(400).json({
            success: false,
            error: error.message,
        });
    }
    res.json({
        success: true,
        data: {
            user: data.user,
            session: data.session,
        },
    });
}));
/**
 * Sign in user
 */
router.post('/signin', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            error: 'Email and password are required',
        });
    }
    const { data, error } = await supabase_1.supabase.auth.signInWithPassword({
        email,
        password,
    });
    if (error) {
        logger_1.logger.error('Signin error', { error: error.message, email });
        return res.status(401).json({
            success: false,
            error: error.message,
        });
    }
    res.json({
        success: true,
        data: {
            user: data.user,
            session: data.session,
        },
    });
}));
/**
 * Sign out user
 */
router.post('/signout', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const token = req.headers.authorization?.substring(7);
    if (token) {
        const { error } = await supabase_1.supabase.auth.signOut();
        if (error) {
            logger_1.logger.error('Signout error', { error: error.message });
        }
    }
    res.json({
        success: true,
        message: 'Signed out successfully',
    });
}));
/**
 * Refresh token
 */
router.post('/refresh', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(400).json({
            success: false,
            error: 'Refresh token is required',
        });
    }
    const { data, error } = await supabase_1.supabase.auth.refreshSession({
        refresh_token: refreshToken,
    });
    if (error) {
        logger_1.logger.error('Token refresh error', { error: error.message });
        return res.status(401).json({
            success: false,
            error: error.message,
        });
    }
    res.json({
        success: true,
        data: {
            session: data.session,
        },
    });
}));
//# sourceMappingURL=auth.js.map