import { Request, Response, NextFunction } from 'express';
import { Admin } from '../models/admin.model';
import { logger } from '../utils/logger';

/**
 * Check if user is a super admin
 * @param req Request object
 * @param res Response object
 * @param next Next function
 */
export const isSuperAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // User ID should be available from auth middleware
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        status: 'error',
        error: 'Unauthorized - Authentication required',
      });
    }

    // Check if user is a super admin
    const isSuperAdmin = await Admin.isSuperAdmin(userId);
    
    if (!isSuperAdmin) {
      // Log access attempt
      logger.warn(`Super admin access attempt by non-super admin: ${userId}`, {
        action: 'SUPER_ADMIN_ACCESS_DENIED',
        userId,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
      });

      return res.status(403).json({
        status: 'error',
        error: 'Forbidden - Super Admin access required',
      });
    }

    // User is a super admin, proceed
    next();
  } catch (error) {
    logger.error(`Error in super admin middleware: ${(error as Error).message}`);
    return res.status(500).json({
      status: 'error',
      error: 'Internal server error',
    });
  }
}; 