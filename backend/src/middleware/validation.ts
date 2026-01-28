import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Middleware to validate request data using Zod schemas
 */
export function validateWithZod(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Validate request body by default, but can be extended for other parts
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'Request validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
          }))
        });
        return;
      }

      // For non-Zod errors, pass to error handler
      next(error);
    }
  };
}

/**
 * Legacy middleware for express-validator (deprecated - use validateWithZod instead)
 */
export function validateRequest(req: Request, res: Response, next: NextFunction): void {
  // This is kept for backward compatibility but should be replaced with Zod
  next();
}

export default validateRequest;
