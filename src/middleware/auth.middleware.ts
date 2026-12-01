import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

// Define UserRole enum since we can't directly import from Prisma client
enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

// Ensure auth logs directory exists
const authLogsDir = path.join(process.cwd(), 'logs', 'auth');
if (!fs.existsSync(authLogsDir)) {
  fs.mkdirSync(authLogsDir, { recursive: true });
}

// Extend Express Request to include user data
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        userId: string;
        email: string;
        role: string;
        username?: string;
      };
    }
  }
}

/**
 * Logs authentication and authorization activity
 * @param req - Express request
 * @param action - Action being performed
 * @param status - Success or failure
 * @param message - Additional information
 */
const logAuthActivity = (
  req: Request,
  action: string,
  status: 'success' | 'failure',
  message?: string
) => {
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const username = req.user?.email || req.body?.email || 'unknown';
  const userId = req.user?.userId || 'unknown';
  const method = req.method;
  const reqPath = req.path;
  const userAgent = req.headers['user-agent'] || 'unknown';

  const logEntry = {
    timestamp,
    ip,
    username,
    userId,
    action,
    status,
    method,
    path: reqPath,
    userAgent,
    message,
  };

  // Log to auth-specific log file with 1-year retention
  const logFile = path.join(authLogsDir, `auth-${new Date().toISOString().split('T')[0]}.log`);
  fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');

  // Also log to main application log
  if (status === 'success') {
    logger.info(`Auth: ${action} by ${username} from ${ip}`, logEntry);
  } else {
    logger.warn(`Auth: ${action} failed for ${username} from ${ip}: ${message}`, logEntry);
  }
};

/**
 * Middleware to authenticate JWT tokens
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logAuthActivity(req, 'AUTHENTICATION', 'failure', 'No bearer token provided');
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      });
    }

    // Extract and verify token
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded) {
      logAuthActivity(req, 'AUTHENTICATION', 'failure', 'Invalid or expired token');
      return res.status(401).json({
        status: 'error',
        message: 'Invalid or expired token',
      });
    }

    // Attach user data to request object
    req.user = decoded;
    
    // Log successful authentication
    logAuthActivity(req, 'AUTHENTICATION', 'success');
    
    next();
  } catch (error) {
    logAuthActivity(req, 'AUTHENTICATION', 'failure', (error as Error).message);
    res.status(401).json({
      status: 'error',
      message: 'Authentication failed',
    });
  }
};

/**
 * Middleware to check if user has required role
 * @param roles - Array of allowed roles
 */
export const restrictTo = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        logAuthActivity(req, 'AUTHORIZATION', 'failure', 'No authenticated user');
        return res.status(401).json({
          status: 'error',
          message: 'Authentication required',
        });
      }

      if (!roles.includes(req.user.role)) {
        logAuthActivity(
          req, 
          'AUTHORIZATION', 
          'failure', 
          `Role ${req.user.role} not allowed. Required: ${roles.join(', ')}`
        );
        return res.status(403).json({
          status: 'error',
          message: 'Access denied. Insufficient permissions',
        });
      }

      // Log successful authorization
      logAuthActivity(
        req, 
        'AUTHORIZATION', 
        'success', 
        `Access granted for role ${req.user.role}`
      );
      
      next();
    } catch (error) {
      logAuthActivity(req, 'AUTHORIZATION', 'failure', (error as Error).message);
      res.status(403).json({
        status: 'error',
        message: 'Authorization failed',
      });
    }
  };
};

// For backward compatibility, keep the authorize function
export const authorize = restrictTo; 