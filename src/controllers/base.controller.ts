import { Request, Response } from 'express';
import { logger } from '../utils/logger';

/**
 * Base Controller with common methods for API responses
 */
export class BaseController {
  /**
   * Send a success response
   * @param res - Express response object
   * @param data - Data to send
   * @param statusCode - HTTP status code (default: 200)
   * @param message - Optional success message
   */
  protected sendSuccess(
    res: Response,
    data: any = {},
    statusCode = 200,
    message = 'Success'
  ): Response {
    return res.status(statusCode).json({
      status: 'success',
      message,
      data,
    });
  }

  /**
   * Send an error response
   * @param res - Express response object
   * @param statusCode - HTTP status code (default: 400)
   * @param message - Error message
   * @param errors - Optional additional error details
   */
  protected sendError(
    res: Response,
    statusCode = 400,
    message = 'Error',
    errors: any = null
  ): Response {
    const response: any = {
      status: 'error',
      message,
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Handle controller method exceptions
   * @param error - Error object
   * @param req - Express request object
   * @param res - Express response object
   */
  protected handleError(error: any, req: Request, res: Response): Response {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal server error';
    
    logger.error(`[${req.method}] ${req.path} - ${message}`);
    
    if (error.stack && process.env.NODE_ENV !== 'production') {
      logger.error(error.stack);
    }
    
    return this.sendError(res, statusCode, message);
  }

  /**
   * Create a controller method with error handling
   * @param handler - Async controller method
   */
  protected createHandler(
    handler: (req: Request, res: Response) => Promise<any>
  ) {
    return async (req: Request, res: Response) => {
      try {
        await handler(req, res);
      } catch (error) {
        this.handleError(error, req, res);
      }
    };
  }
} 