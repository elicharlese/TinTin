import { Request, Response, NextFunction } from 'express';
/**
 * Rate limiting middleware
 */
export declare function rateLimiterMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
/**
 * Create custom rate limiter for specific endpoints
 */
export declare function createCustomRateLimiter(options: {
    points: number;
    duration: number;
    blockDuration?: number;
}): (req: Request, res: Response, next: NextFunction) => Promise<void>;
export { rateLimiterMiddleware as rateLimiter };
export { rateLimiterMiddleware as rateLimitStrict };
//# sourceMappingURL=rateLimiter.d.ts.map