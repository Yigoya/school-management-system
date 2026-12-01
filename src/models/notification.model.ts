import { PrismaClient, Prisma, NotificationType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export { NotificationType } from '@prisma/client';

export interface MultilingualMessage {
  AMHARIC: string;
  ENGLISH: string;
  AFAN_OROMO: string;
}

export interface NotificationCreate {
  userId: string;
  title: string;
  message: MultilingualMessage;
  type: NotificationType;
}

export interface NotificationResponse {
  id: string;
  title: string;
  message: MultilingualMessage;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export class Notification {
  /**
   * Create a new notification
   * @param data Notification data
   * @returns Created notification
   */
  static async create(data: NotificationCreate): Promise<NotificationResponse> {
    try {
      // Create notification
      const notification = await prisma.notification.create({
        data: {
          id: uuidv4(),
          userId: data.userId,
          title: data.title,
          message: data.message as unknown as Prisma.JsonValue,
          type: data.type,
          isRead: false
        },
      });

      logger.info(`Notification created: ${notification.id}`, {
        action: 'NOTIFICATION_CREATE',
        notificationId: notification.id,
        userId: data.userId,
        type: data.type
      });

      return {
        ...notification,
        message: notification.message as unknown as MultilingualMessage,
        type: notification.type
      };
    } catch (error) {
      logger.error(`Error creating notification: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find notification by ID
   * @param id Notification ID
   * @returns Notification data or null if not found
   */
  static async findById(id: string): Promise<NotificationResponse | null> {
    try {
      const notification = await prisma.notification.findUnique({
        where: { id }
      });

      if (!notification) return null;

      return {
        ...notification,
        message: notification.message as unknown as MultilingualMessage,
        type: notification.type
      };
    } catch (error) {
      logger.error(`Error finding notification by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all notifications for a user
   * @param userId User ID
   * @param options Query options
   * @returns List of notifications with pagination metadata
   */
  static async findByUser(
    userId: string, 
    options?: { 
      isRead?: boolean,
      type?: NotificationType,
      page?: number,
      limit?: number
    }
  ): Promise<{
    notifications: NotificationResponse[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const page = options?.page || 1;
      const limit = options?.limit || 10;
      const skip = (page - 1) * limit;
      
      // Build where clause
      const where: any = { userId };
      
      if (options?.isRead !== undefined) {
        where.isRead = options.isRead;
      }
      
      if (options?.type) {
        where.type = options.type;
      }

      // Count total notifications
      const total = await prisma.notification.count({ where });

      // Get paginated notifications
      const notifications = await prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      });

      return {
        notifications: notifications.map(notification => ({
          ...notification,
          message: notification.message as unknown as MultilingualMessage,
          type: notification.type
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1
      };
    } catch (error) {
      logger.error(`Error finding notifications for user: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Mark notification as read
   * @param id Notification ID
   * @returns Updated notification or null if not found
   */
  static async markAsRead(id: string): Promise<NotificationResponse | null> {
    try {
      // Check if notification exists
      const existingNotification = await prisma.notification.findUnique({
        where: { id }
      });

      if (!existingNotification) {
        return null;
      }

      // Mark notification as read
      const notification = await prisma.notification.update({
        where: { id },
        data: {
          isRead: true,
          updatedAt: new Date()
        }
      });

      logger.info(`Notification marked as read: ${notification.id}`, {
        action: 'NOTIFICATION_READ',
        notificationId: notification.id,
        userId: notification.userId
      });

      return {
        ...notification,
        message: notification.message as unknown as MultilingualMessage,
        type: notification.type
      };
    } catch (error) {
      logger.error(`Error marking notification as read: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete notification
   * @param id Notification ID
   * @returns Whether deletion was successful
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Check if notification exists
      const existingNotification = await prisma.notification.findUnique({
        where: { id }
      });

      if (!existingNotification) {
        return false;
      }

      // Delete notification
      await prisma.notification.delete({
        where: { id }
      });

      logger.info(`Notification deleted: ${id}`, {
        action: 'NOTIFICATION_DELETE',
        notificationId: id,
        userId: existingNotification.userId
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting notification: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Create a notification with multilingual support
   * @param userId User ID
   * @param title Notification title
   * @param messageEn English message
   * @param type Notification type
   * @returns Created notification
   */
  static async createMultilingual(
    userId: string,
    title: string,
    messageEn: string,
    type: NotificationType
  ): Promise<NotificationResponse> {
    // Create a simple multilingual message (in production, you would use translation service)
    const message: MultilingualMessage = {
      ENGLISH: messageEn,
      AMHARIC: `${messageEn} (Amharic)`, // Placeholder for actual translation
      AFAN_OROMO: `${messageEn} (Afan Oromo)` // Placeholder for actual translation
    };

    return this.create({
      userId,
      title,
      message,
      type
    });
  }
} 