import { Request, Response, NextFunction } from 'express';
import { AnyObject, ObjectSchema, ValidationError } from 'yup';

type RequestSource = 'body' | 'query' | 'params';

/**
 * Validates and sanitizes request data using Yup schemas.
 * stripUnknown removes unexpected fields (reduces mass-assignment risk).
 */
export function validate(schema: ObjectSchema<AnyObject>, source: RequestSource = 'body') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validated = await schema.validate(req[source], {
        abortEarly: false,
        stripUnknown: true,
      });
      req[source] = validated;
      next();
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors,
        });
        return;
      }
      next(error);
    }
  };
}
