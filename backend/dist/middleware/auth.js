"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.auth = authMiddleware;
exports.optionalAuthMiddleware = optionalAuthMiddleware;
exports.adminAuthMiddleware = adminAuthMiddleware;
exports.reportsAccessMiddleware = reportsAccessMiddleware;
exports.reportsAdminMiddleware = reportsAdminMiddleware;
const config_1 = require("../config");
const logger_1 = require("../utils/logger");
/**
 * Authentication middleware
 * Verifies JWT token and loads user information
 */
async function authMiddleware(req, res, next) {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
                message: 'Access token is required',
            });
            return;
        }
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        // Verify token with Supabase
        const { data: { user }, error } = await config_1.supabase.auth.getUser(token);
        if (error || !user) {
            logger_1.logger.warn('Invalid token provided', {
                error: error?.message,
                ip: req.ip,
                userAgent: req.get('User-Agent'),
            });
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
                message: 'Invalid or expired token',
            });
            return;
        }
        // Get user profile from database
        const { data: userProfile, error: profileError } = await config_1.supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single();
        if (profileError || !userProfile) {
            logger_1.logger.error('Failed to load user profile', {
                userId: user.id,
                error: profileError?.message,
            });
            res.status(500).json({
                success: false,
                error: 'Internal Server Error',
                message: 'Failed to load user profile',
            });
            return;
        }
        // Attach user to request object
        req.user = {
            id: userProfile.id,
            email: userProfile.email,
            createdAt: new Date(userProfile.created_at),
            updatedAt: new Date(userProfile.updated_at),
        };
        req.accessToken = token;
        next();
    }
    catch (error) {
        logger_1.logger.error('Authentication error', {
            error: error instanceof Error ? error.message : String(error),
            ip: req.ip,
            userAgent: req.get('User-Agent'),
        });
        res.status(500).json({
            success: false,
            error: 'Internal Server Error',
            message: 'Authentication failed',
        });
    }
}
/**
 * Optional authentication middleware
 * Loads user if token is present, but doesn't require it
 */
async function optionalAuthMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            // No token provided, continue without user
            next();
            return;
        }
        const token = authHeader.substring(7);
        const { data: { user }, error } = await config_1.supabase.auth.getUser(token);
        if (!error && user) {
            const { data: userProfile } = await config_1.supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();
            if (userProfile) {
                req.user = {
                    id: userProfile.id,
                    email: userProfile.email,
                    createdAt: new Date(userProfile.created_at),
                    updatedAt: new Date(userProfile.updated_at),
                };
                req.accessToken = token;
            }
        }
        next();
    }
    catch (error) {
        // Ignore authentication errors for optional auth
        next();
    }
}
/**
 * Admin authentication middleware
 * Requires user to be authenticated and have admin role
 */
async function adminAuthMiddleware(req, res, next) {
    await authMiddleware(req, res, async () => {
        // Check if user has admin role
        // This is a placeholder - implement your admin role logic
        const isAdmin = await checkAdminRole(req.user.id);
        if (!isAdmin) {
            res.status(403).json({
                success: false,
                error: 'Forbidden',
                message: 'Admin access required',
            });
            return;
        }
        next();
    });
}
/**
 * Check if user has admin role
 * This is a placeholder function - implement based on your role system
 */
async function checkAdminRole(userId) {
    // TODO: Implement admin role checking logic
    // This could check a user_roles table or user metadata
    return false;
}
/**
 * Reports access middleware
 * Checks if user has permission to access reports functionality
 */
async function reportsAccessMiddleware(req, res, next) {
    await authMiddleware(req, res, async () => {
        const hasAccess = await checkReportsAccess(req.user.id);
        if (!hasAccess) {
            res.status(403).json({
                success: false,
                error: 'Forbidden',
                message: 'Reports access required',
            });
            return;
        }
        next();
    });
}
/**
 * Reports admin middleware
 * Checks if user has admin permissions for reports (create/edit templates, manage schedules)
 */
async function reportsAdminMiddleware(req, res, next) {
    await authMiddleware(req, res, async () => {
        const hasAdminAccess = await checkReportsAdminAccess(req.user.id);
        if (!hasAdminAccess) {
            res.status(403).json({
                success: false,
                error: 'Forbidden',
                message: 'Reports admin access required',
            });
            return;
        }
        next();
    });
}
/**
 * Check if user has basic reports access
 */
async function checkReportsAccess(userId) {
    try {
        // Check if user has reports feature enabled
        const { data: userProfile } = await config_1.supabase
            .from('users')
            .select('subscription_tier, features_enabled')
            .eq('id', userId)
            .single();
        if (!userProfile)
            return false;
        // Check subscription tier allows reports
        const allowedTiers = ['pro', 'enterprise', 'admin'];
        if (!allowedTiers.includes(userProfile.subscription_tier)) {
            return false;
        }
        // Check if reports feature is enabled
        const featuresEnabled = userProfile.features_enabled || [];
        return featuresEnabled.includes('reports');
    }
    catch (error) {
        logger_1.logger.error('Error checking reports access:', error);
        return false;
    }
}
/**
 * Check if user has reports admin access
 */
async function checkReportsAdminAccess(userId) {
    try {
        // First check basic reports access
        if (!(await checkReportsAccess(userId))) {
            return false;
        }
        // Check for admin role or reports admin permission
        const { data: userProfile } = await config_1.supabase
            .from('users')
            .select('role, permissions')
            .eq('id', userId)
            .single();
        if (!userProfile)
            return false;
        // Admin role has full access
        if (userProfile.role === 'admin') {
            return true;
        }
        // Check specific permissions
        const permissions = userProfile.permissions || [];
        return permissions.includes('reports_admin') || permissions.includes('manage_templates');
    }
    catch (error) {
        logger_1.logger.error('Error checking reports admin access:', error);
        return false;
    }
}
exports.default = authMiddleware;
//# sourceMappingURL=auth.js.map