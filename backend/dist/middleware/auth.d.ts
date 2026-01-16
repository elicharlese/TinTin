import { Request, Response, NextFunction } from 'express';
import type { User } from '../types';
/**
 * Extended Request interface to include user
 */
export interface AuthenticatedRequest extends Request {
    user?: User;
    accessToken?: string;
}
/**
 * Authentication middleware
 * Verifies JWT token and loads user information
 */
export declare function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
/**
 * Optional authentication middleware
 * Loads user if token is present, but doesn't require it
 */
export declare function optionalAuthMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
/**
 * Admin authentication middleware
 * Requires user to be authenticated and have admin role
 */
export declare function adminAuthMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
/**
 * Reports access middleware
 * Checks if user has permission to access reports functionality
 */
export declare function reportsAccessMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
/**
 * Reports admin middleware
 * Checks if user has admin permissions for reports (create/edit templates, manage schedules)
 */
export declare function reportsAdminMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export default authMiddleware;
export { authMiddleware as auth };
//# sourceMappingURL=auth.d.ts.map