import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Helper type to wrap Express route handlers to fix typing issues with Express v5
 * This ensures routes properly handle the return type expected by Express v5
 */
export const asyncHandler = <T>(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<T> | T
): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}; 