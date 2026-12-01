import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { Notification } from '../models/notification.model';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Ensure dashboard logs directory exists
const dashboardLogsDir = path.join(process.cwd(), 'logs', 'dashboard');
if (!fs.existsSync(dashboardLogsDir)) {
  fs.mkdirSync(dashboardLogsDir, { recursive: true });
}

/**
 * Log dashboard activity to dedicated log file
 */
const logDashboardAccess = (req: Request, action: string, executionTime?: number) => {
  try {
    const timestamp = new Date().toISOString();
    const userId = req.user?.id || 'unknown';
    const role = req.user?.role || 'unknown';
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    const logEntry = {
      timestamp,
      userId,
      role,
      ip,
      userAgent,
      action,
      executionTime
    };

    const logFile = path.join(dashboardLogsDir, `dashboard-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
  } catch (error) {
    logger.error(`Error logging dashboard access: ${(error as Error).message}`);
  }
};

export class DashboardController {
  /**
   * Get dashboard data based on user role
   * @route GET /api/v1/dashboard
   */
  static async getDashboard(req: Request, res: Response) {
    const startTime = Date.now();
    
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          error: 'Authentication required',
        });
      }

      const { id: userId, role } = req.user;
      
      // Get user with their language preference
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { preferredLanguage: true }
      });
      
      // Get the user's preferred language from database or default to English
      const language = user?.preferredLanguage || 'ENGLISH';
      
      // Get dashboard data based on user role
      const dashboardData = await DashboardService.getDashboardData(userId, role, language);
      
      const executionTime = Date.now() - startTime;
      
      // Log dashboard access
      logDashboardAccess(req, 'GET_DASHBOARD', executionTime);
      
      return res.status(200).json({
        status: 'success',
        data: dashboardData,
        // Include execution time in response during development
        ...(process.env.NODE_ENV !== 'production' && { executionTime: `${executionTime}ms` })
      });
    } catch (error) {
      logger.error(`Error getting dashboard: ${(error as Error).message}`);
      
      // Log failed dashboard access
      logDashboardAccess(req, 'GET_DASHBOARD_ERROR');
      
      // Return appropriate error response
      if ((error as Error).message.includes('not found')) {
        return res.status(404).json({
          status: 'error',
          error: (error as Error).message,
        });
      }
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch dashboard data',
      });
    }
  }

  /**
   * Get user notifications with filtering
   * @route GET /api/v1/dashboard/notifications
   */
  static async getNotifications(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          error: 'Authentication required',
        });
      }

      const { id: userId } = req.user;
      
      // Parse query parameters
      const isRead = req.query.read === 'false' ? false : 
                    req.query.read === 'true' ? true : undefined;
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
      
      // Get notifications
      const notificationsData = await Notification.findByUser(userId, {
        isRead,
        page,
        limit
      });
      
      // Log notification access
      logDashboardAccess(req, 'GET_NOTIFICATIONS');
      
      return res.status(200).json({
        status: 'success',
        data: notificationsData
      });
    } catch (error) {
      logger.error(`Error getting notifications: ${(error as Error).message}`);
      
      // Log failed notification access
      logDashboardAccess(req, 'GET_NOTIFICATIONS_ERROR');
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch notifications',
      });
    }
  }

  /**
   * Mark notification as read
   * @route POST /api/v1/dashboard/notifications/:id/read
   */
  static async markNotificationAsRead(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          error: 'Authentication required',
        });
      }

      const { id } = req.params;
      
      // Get notification to check ownership
      const notification = await Notification.findById(id);
      
      if (!notification) {
        return res.status(404).json({
          status: 'error',
          error: 'Notification not found',
        });
      }
      
      // Check if the notification belongs to the authenticated user
      if (notification.userId !== req.user.id) {
        return res.status(403).json({
          status: 'error',
          error: 'You do not have permission to modify this notification',
        });
      }
      
      // Mark notification as read
      const updatedNotification = await Notification.markAsRead(id);
      
      // Log notification read
      logDashboardAccess(req, 'MARK_NOTIFICATION_READ');
      
      return res.status(200).json({
        status: 'success',
        message: 'Notification marked as read',
        data: updatedNotification
      });
    } catch (error) {
      logger.error(`Error marking notification as read: ${(error as Error).message}`);
      
      // Log failed notification marking
      logDashboardAccess(req, 'MARK_NOTIFICATION_READ_ERROR');
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to mark notification as read',
      });
    }
  }
} 