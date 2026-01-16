"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiterMiddleware = rateLimiterMiddleware;
exports.rateLimiter = rateLimiterMiddleware;
exports.rateLimitStrict = rateLimiterMiddleware;
exports.createCustomRateLimiter = createCustomRateLimiter;
const rate_limiter_flexible_1 = require("rate-limiter-flexible");
const config_1 = require("../config");
const logger_1 = require("../utils/logger");
/**
 * Rate limiter configuration
 */
const rateLimiterConfig = {
    keyPrefix: 'tintin_rate_limit',
    points: config_1.config.rateLimiting.maxRequests, // Number of requests
    duration: config_1.config.rateLimiting.windowMs / 1000, // Per duration in seconds
    blockDuration: config_1.config.rateLimiting.windowMs / 1000, // Block for duration in seconds
};
/**
 * Create rate limiter instance
 * Uses Redis if available, otherwise falls back to memory
 */
function createRateLimiter() {
    if (config_1.config.redis.url) {
        try {
            // Use Redis for distributed rate limiting
            return new rate_limiter_flexible_1.RateLimiterRedis({
                ...rateLimiterConfig,
                storeClient: require('redis').createClient({
                    url: config_1.config.redis.url,
                }),
            });
        }
        catch (error) {
            logger_1.logger.warn('Failed to connect to Redis for rate limiting, falling back to memory');
        }
    }
    // Fallback to memory-based rate limiting
    return new rate_limiter_flexible_1.RateLimiterMemory(rateLimiterConfig);
}
const rateLimiter = createRateLimiter();
/**
 * Rate limiting middleware
 */
async function rateLimiterMiddleware(req, res, next) {
    try {
        // Use IP address as the key for rate limiting
        const key = req.ip || 'unknown';
        // Check rate limit
        await rateLimiter.consume(key);
        // If successful, continue to next middleware
        next();
    }
    catch (rejRes) {
        // Rate limit exceeded
        const remainingPoints = rejRes?.remainingPoints || 0;
        const msBeforeNext = rejRes?.msBeforeNext || 0;
        const totalHits = rejRes?.totalHits || 0;
        // Set rate limit headers
        res.set({
            'Retry-After': Math.round(msBeforeNext / 1000) || 1,
            'X-RateLimit-Limit': config_1.config.rateLimiting.maxRequests.toString(),
            'X-RateLimit-Remaining': Math.max(0, remainingPoints).toString(),
            'X-RateLimit-Reset': new Date(Date.now() + msBeforeNext).toISOString(),
        });
        // Log rate limit exceeded
        logger_1.logger.warn('Rate limit exceeded', {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            url: req.url,
            method: req.method,
            totalHits,
            remainingPoints,
        });
        // Send rate limit error response
        res.status(429).json({
            success: false,
            error: 'Too Many Requests',
            message: 'Rate limit exceeded. Please try again later.',
            retryAfter: Math.round(msBeforeNext / 1000),
        });
    }
}
/**
 * Create custom rate limiter for specific endpoints
 */
function createCustomRateLimiter(options) {
    const customLimiter = new rate_limiter_flexible_1.RateLimiterMemory({
        keyPrefix: 'tintin_custom_rate_limit',
        points: options.points,
        duration: options.duration,
        blockDuration: options.blockDuration || options.duration,
    });
    return async (req, res, next) => {
        try {
            const key = req.ip || 'unknown';
            await customLimiter.consume(key);
            next();
        }
        catch (rejRes) {
            const msBeforeNext = rejRes?.msBeforeNext || 0;
            res.set({
                'Retry-After': Math.round(msBeforeNext / 1000) || 1,
            });
            res.status(429).json({
                success: false,
                error: 'Too Many Requests',
                message: 'Rate limit exceeded for this endpoint.',
                retryAfter: Math.round(msBeforeNext / 1000),
            });
        }
    };
}
//# sourceMappingURL=rateLimiter.js.map