import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { logger } from '../utils/logger';

/**
 * Middleware for validating request data using Joi schemas
 * @param schema - Joi validation schema
 * @param property - Request property to validate (body, params, query)
 */
export const validate = (schema: Joi.ObjectSchema, property: 'body' | 'params' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = schema.validate(req[property], {
        abortEarly: false,
        stripUnknown: true,
      });

      if (!error) {
        return next();
      }

      const errorDetails = error.details.map((detail) => ({
        message: detail.message,
        path: detail.path,
      }));

      logger.warn(`Validation error: ${JSON.stringify(errorDetails)}`);

      return res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: errorDetails,
      });
    } catch (error) {
      logger.error(`Validation middleware error: ${(error as Error).message}`);
      return res.status(500).json({
        status: 'error',
        message: 'Server error during validation',
      });
    }
  };
}; 