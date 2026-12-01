import { Request, Response } from 'express';
import { Attendance, AttendanceCreate, AttendanceFilter, BulkAttendanceCreate, AttendanceStatus } from '../models/attendance.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class AttendanceController extends BaseController {
  /**
   * Create a new attendance record (Teacher only)
   * @route POST /api/v1/attendance
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const attendanceData: AttendanceCreate = {
        ...req.body,
        teacherId: req.user?.userId, // Set teacher ID from authenticated user
        date: new Date(req.body.date), // Convert string date to Date object
      };

      // Create attendance
      const attendance = await Attendance.create(attendanceData);

      // Log attendance creation
      logger.info(`Attendance created for student: ${attendance.studentId}, course: ${attendance.courseId}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_CREATE',
        studentId: attendance.studentId,
        courseId: attendance.courseId,
        status: attendance.status,
      });

      return this.sendSuccess(
        res,
        {
          attendanceId: attendance.id,
          studentId: attendance.studentId,
          courseId: attendance.courseId,
          date: attendance.date,
          status: attendance.status,
        },
        201,
        'Attendance recorded successfully'
      );
    } catch (error) {
      logger.error(`Error creating attendance: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      if ((error as Error).message.includes('already exists')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error recording attendance',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Create bulk attendance records (Teacher only)
   * @route POST /api/v1/attendance/bulk
   */
  async createBulk(req: Request, res: Response): Promise<Response> {
    try {
      const bulkAttendanceData: BulkAttendanceCreate = {
        ...req.body,
        teacherId: req.user?.userId, // Set teacher ID from authenticated user
        date: new Date(req.body.date), // Convert string date to Date object
      };

      // Create bulk attendance
      const result = await Attendance.createBulk(bulkAttendanceData);

      // Log bulk attendance creation
      logger.info(`Bulk attendance created: ${result.count} records for course: ${bulkAttendanceData.courseId}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_BULK_CREATE',
        courseId: bulkAttendanceData.courseId,
        count: result.count,
      });

      return this.sendSuccess(
        res,
        {
          message: 'Attendance recorded',
          count: result.count,
        },
        201,
        'Attendance records created successfully'
      );
    } catch (error) {
      logger.error(`Error creating bulk attendance: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_BULK_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      if ((error as Error).message.includes('already exists')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error recording bulk attendance',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get attendance records for a specific student (Teacher or the Student)
   * @route GET /api/v1/attendance/student/:studentId
   */
  async getStudentAttendance(req: Request, res: Response): Promise<Response> {
    try {
      const { studentId } = req.params;
      const userRole = req.user?.role;
      const userId = req.user?.userId;

      // For student role, verify they are accessing their own attendance
      if (userRole === 'STUDENT' && userId !== studentId) {
        return this.sendError(
          res,
          403,
          'Access denied. Students can only view their own attendance records'
        );
      }

      // Set up filter
      const filter: AttendanceFilter = {
        studentId,
        courseId: req.query.courseId as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Add date filtering if provided
      if (req.query.date) {
        filter.date = new Date(req.query.date as string);
      } else if (req.query.startDate || req.query.endDate) {
        if (req.query.startDate) {
          filter.startDate = new Date(req.query.startDate as string);
        }
        if (req.query.endDate) {
          filter.endDate = new Date(req.query.endDate as string);
        }
      }

      // Get attendance records
      const { attendances, total, page, limit } = await Attendance.findAll(filter);

      // Log attendance records access
      logger.info(`Attendance records accessed for student: ${studentId}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_ACCESS',
        studentId,
        courseId: filter.courseId,
      });

      return this.sendSuccess(res, {
        attendances,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving attendance records: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'ATTENDANCE_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving attendance records',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get attendance records for a specific course (Teacher only)
   * @route GET /api/v1/attendance/course/:courseId
   */
  async getCourseAttendance(req: Request, res: Response): Promise<Response> {
    try {
      const { courseId } = req.params;

      // Set up filter
      const filter: AttendanceFilter = {
        courseId,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Add date filtering if provided
      if (req.query.date) {
        filter.date = new Date(req.query.date as string);
      } else if (req.query.startDate || req.query.endDate) {
        if (req.query.startDate) {
          filter.startDate = new Date(req.query.startDate as string);
        }
        if (req.query.endDate) {
          filter.endDate = new Date(req.query.endDate as string);
        }
      }

      // Get attendance records
      const { attendances, total, page, limit } = await Attendance.findAll(filter);

      // Log attendance records access
      logger.info(`Attendance records accessed for course: ${courseId}`, {
        userId: req.user?.userId,
        action: 'COURSE_ATTENDANCE_ACCESS',
        courseId,
      });

      return this.sendSuccess(res, {
        attendances,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving course attendance records: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_ATTENDANCE_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving course attendance records',
        { error: (error as Error).message }
      );
    }
  }
} 