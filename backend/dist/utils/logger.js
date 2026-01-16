"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.createLogger = createLogger;
exports.logRequest = logRequest;
const winston_1 = __importDefault(require("winston"));
const config_1 = require("../config");
/**
 * Winston logger configuration
 * Provides structured logging with different levels and formats
 */
const loggerConfig = {
    level: config_1.config.monitoring.logLevel,
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json(), winston_1.default.format.printf(({ timestamp, level, message, ...meta }) => {
        return JSON.stringify({
            timestamp,
            level,
            message,
            ...meta,
        });
    })),
    defaultMeta: {
        service: 'tintin-backend',
        environment: config_1.config.NODE_ENV,
    },
    transports: [
        // Console transport for development
        new winston_1.default.transports.Console({
            format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple()),
        }),
    ],
};
// Add file transport for production
if (config_1.config.NODE_ENV === 'production') {
    loggerConfig.transports.push(...[
        new winston_1.default.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        new winston_1.default.transports.File({
            filename: 'logs/combined.log',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        })
    ]);
}
exports.logger = winston_1.default.createLogger(loggerConfig);
/**
 * Create a child logger with additional context
 */
function createLogger(context) {
    return exports.logger.child(context);
}
/**
 * Log HTTP requests
 */
function logRequest(req, res, responseTime) {
    exports.logger.info('HTTP Request', {
        method: req.method,
        url: req.url,
        status: res.statusCode,
        responseTime: `${responseTime}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip,
        userId: req.user?.id,
    });
}
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map