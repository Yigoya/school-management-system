import { Notification, NotificationType, MultilingualMessage } from '../models/notification.model';
import { logger } from './logger';

/**
 * Notification utility functions
 */
export const NotificationUtil = {
  /**
   * Create a new attendance notification
   * @param userId User ID to notify
   * @param attendance Attendance record details
   * @returns Created notification
   */
  async createAttendanceNotification(userId: string, attendance: any): Promise<any> {
    try {
      const multilingualMessage: MultilingualMessage = {
        ENGLISH: `Your attendance has been marked ${attendance.status} for ${attendance.course.name}.`,
        AMHARIC: `የእርስዎ ተሳትፎ ${attendance.status} ተብሎ ተመዝግቧል ለ${attendance.course.name}.`,
        AFAN_OROMO: `Argama keessan ${attendance.status} jedhamee ${attendance.course.name} tiif galmeeffameera.`
      };

      return await Notification.create({
        userId,
        title: 'Attendance Update',
        message: multilingualMessage,
        type: NotificationType.ATTENDANCE
      });
    } catch (error) {
      logger.error(`Failed to create attendance notification: ${(error as Error).message}`);
      throw error;
    }
  },

  /**
   * Create a new grade notification
   * @param userId User ID to notify
   * @param grade Grade record details
   * @returns Created notification
   */
  async createGradeNotification(userId: string, grade: any): Promise<any> {
    try {
      const multilingualMessage: MultilingualMessage = {
        ENGLISH: `You have received a grade of ${grade.grade} (${grade.marks} marks) in ${grade.course.name}.`,
        AMHARIC: `በ${grade.course.name} ውስጥ ${grade.grade} (${grade.marks} ነጥብ) ውጤት አግኝተዋል.`,
        AFAN_OROMO: `Qabxii ${grade.grade} (${grade.marks}) ${grade.course.name} keessatti argataniirtu.`
      };

      return await Notification.create({
        userId,
        title: 'New Grade Posted',
        message: multilingualMessage,
        type: NotificationType.GRADE
      });
    } catch (error) {
      logger.error(`Failed to create grade notification: ${(error as Error).message}`);
      throw error;
    }
  },

  /**
   * Create a new exam notification
   * @param userId User ID to notify
   * @param exam Exam record details
   * @returns Created notification
   */
  async createExamNotification(userId: string, exam: any): Promise<any> {
    try {
      const examDateFormatted = new Date(exam.date).toLocaleDateString();

      const multilingualMessage: MultilingualMessage = {
        ENGLISH: `An exam for ${exam.course.name} has been scheduled for ${examDateFormatted} at ${exam.time}. Location: ${exam.location}.`,
        AMHARIC: `ለ${exam.course.name} ፈተና በ${examDateFormatted} በ${exam.time} ተያይዟል። ቦታ፡ ${exam.location}።`,
        AFAN_OROMO: `Qormaanni ${exam.course.name} tiif ${examDateFormatted} yeroo ${exam.time} qindaa'eera. Iddoo: ${exam.location}.`
      };

      return await Notification.create({
        userId,
        title: 'Upcoming Exam',
        message: multilingualMessage,
        type: NotificationType.EXAM
      });
    } catch (error) {
      logger.error(`Failed to create exam notification: ${(error as Error).message}`);
      throw error;
    }
  },

  /**
   * Create a system notification for a user
   * @param userId User ID to notify
   * @param title Notification title
   * @param messages Multilingual messages
   * @returns Created notification
   */
  async createSystemNotification(userId: string, title: string, messages: MultilingualMessage): Promise<any> {
    try {
      return await Notification.create({
        userId,
        title,
        message: messages,
        type: NotificationType.SYSTEM
      });
    } catch (error) {
      logger.error(`Failed to create system notification: ${(error as Error).message}`);
      throw error;
    }
  },

  /**
   * Create a notification for multiple users
   * @param userIds Array of user IDs to notify
   * @param title Notification title
   * @param messages Multilingual messages
   * @param type Notification type
   * @returns Array of created notifications
   */
  async createBulkNotifications(
    userIds: string[],
    title: string,
    messages: MultilingualMessage,
    type: NotificationType
  ): Promise<any[]> {
    try {
      const notifications = [];

      for (const userId of userIds) {
        const notification = await Notification.create({
          userId,
          title,
          message: messages,
          type
        });
        notifications.push(notification);
      }

      return notifications;
    } catch (error) {
      logger.error(`Failed to create bulk notifications: ${(error as Error).message}`);
      throw error;
    }
  }
}; 