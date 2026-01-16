import winston from 'winston';
export declare const logger: winston.Logger;
/**
 * Create a child logger with additional context
 */
export declare function createLogger(context: Record<string, any>): winston.Logger;
/**
 * Log HTTP requests
 */
export declare function logRequest(req: any, res: any, responseTime: number): void;
export default logger;
//# sourceMappingURL=logger.d.ts.map