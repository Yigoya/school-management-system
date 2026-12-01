import { Request, Response } from 'express';
import { Course, CourseCreate, CourseFilter } from '../models/course.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class CourseController extends BaseController {
  /**
   * Create a new course (Admin only)
   * @route POST /api/v1/courses
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const courseData: CourseCreate = req.body;

      // Create course
      const course = await Course.create(courseData);

      // Log course creation
      logger.info(`Course created: ${course.id}`, {
        userId: req.user?.userId,
        action: 'COURSE_CREATE',
        courseId: course.id,
      });

      return this.sendSuccess(
        res,
        {
          courseId: course.id,
          code: course.code,
          name: course.name
        },
        201,
        'Course created successfully'
      );
    } catch (error) {
      logger.error(`Error creating course: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error creating course',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get course by ID
   * @route GET /api/v1/courses/:id
   */
  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      // Get course
      const course = await Course.findById(id);

      if (!course) {
        return this.sendError(res, 404, 'Course not found');
      }

      // Return full data
      return this.sendSuccess(res, course);
    } catch (error) {
      logger.error(`Error getting course: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_GET_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving course',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get courses with filters
   * @route GET /api/v1/courses
   */
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      // Parse query parameters
      const filter: CourseFilter = {
        level: req.query.level as any,
        department: req.query.department as string,
        language: req.query.language as any,
        search: req.query.search as string,
        teacherId: req.query.teacherId as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered courses
      const { courses, total, page, limit } = await Course.findAll(filter);

      // Log courses list access
      logger.info(`Courses list accessed`, {
        userId: req.user?.userId,
        action: 'COURSE_LIST_ACCESS',
        filter,
      });

      return this.sendSuccess(res, {
        courses,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error listing courses: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_LIST_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving courses',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Update course information (Admin only)
   * @route PUT /api/v1/courses/:id
   */
  async update(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Update course
      const course = await Course.update(id, updateData);

      if (!course) {
        return this.sendError(res, 404, 'Course not found');
      }

      // Log course update
      logger.info(`Course updated: ${id}`, {
        userId: req.user?.userId,
        action: 'COURSE_UPDATE',
        courseId: id,
        fields: Object.keys(updateData),
      });

      return this.sendSuccess(
        res,
        course,
        200,
        'Course updated successfully'
      );
    } catch (error) {
      logger.error(`Error updating course: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_UPDATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error updating course',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Soft delete a course (Admin only)
   * @route DELETE /api/v1/courses/:id
   */
  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      // Delete course (soft delete)
      const success = await Course.delete(id);

      if (!success) {
        return this.sendError(res, 404, 'Course not found');
      }

      // Log course deletion
      logger.info(`Course deleted: ${id}`, {
        userId: req.user?.userId,
        action: 'COURSE_DELETE',
        courseId: id,
      });

      return this.sendSuccess(res, null, 200, 'Course deleted successfully');
    } catch (error) {
      logger.error(`Error deleting course: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'COURSE_DELETE_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error deleting course',
        { error: (error as Error).message }
      );
    }
  }
} 