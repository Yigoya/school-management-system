import { Request } from 'express';
import fs from 'fs';
import path from 'path';
import { logger } from './logger';

// Ensure admin logs directory exists
const adminLogsDir = path.join(process.cwd(), 'logs', 'admin');
if (!fs.existsSync(adminLogsDir)) {
  fs.mkdirSync(adminLogsDir, { recursive: true });
}

/**
 * Log admin activity to a dedicated file
 * @param req Express request object
 * @param action Action being performed
 * @param status Success or failure
 * @param details Additional details about the action
 */
export const logAdminActivity = (
  req: Request,
  action: string,
  status: 'success' | 'failure',
  details?: any
) => {
  try {
    const timestamp = new Date().toISOString();
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const adminId = req.user?.id || 'unknown';
    const userId = req.user?.userId || 'unknown';
    const email = req.user?.email || 'unknown';
    const role = req.user?.role || 'unknown';
    const isSuperAdmin = req.body?.isSuperAdmin || false;
    const method = req.method;
    const path = req.path;
    const userAgent = req.headers['user-agent'] || 'unknown';

    const logEntry = {
      timestamp,
      ip,
      adminId,
      userId,
      email,
      role,
      isSuperAdmin,
      action,
      status,
      method,
      path,
      userAgent,
      details,
    };

    // Log to admin-specific log file with 1-year retention
    const logFile = path.join(adminLogsDir, `admin-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');

    // Also log to main application log
    if (status === 'success') {
      logger.info(`Admin: ${action} by ${email} (${adminId})`, logEntry);
    } else {
      logger.warn(`Admin: ${action} failed for ${email} (${adminId}): ${details}`, logEntry);
    }
  } catch (error) {
    logger.error(`Error logging admin activity: ${(error as Error).message}`);
  }
};

/**
 * Log settings change for auditability
 * @param req Express request object
 * @param key Settings key being modified
 * @param oldValue Previous value (if any)
 * @param newValue New value being set
 */
export const logSettingsChange = (
  req: Request,
  key: string,
  oldValue?: any,
  newValue?: any
) => {
  try {
    logAdminActivity(req, 'SETTINGS_UPDATE', 'success', {
      key,
      oldValue,
      newValue,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error(`Error logging settings change: ${(error as Error).message}`);
  }
}; 