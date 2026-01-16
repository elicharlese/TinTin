import { Request, Response, NextFunction } from 'express';
import type { AppError } from '@/types';
/**
 * Global error handling middleware
 * Catches all errors and returns standardized error responses
 */
export declare function errorHandler(error: AppError | Error, req: Request, res: Response, next: NextFunction): void;
/**
 * Async error wrapper
 * Wraps async route handlers to catch errors and pass to error handler
 */
export declare function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>): (req: Request, res: Response, next: NextFunction) => void;
/**
 * 404 Not Found handler
 */
export declare function notFoundHandler(req: Request, res: Response): void;
//# sourceMappingURL=errorHandler.d.ts.map