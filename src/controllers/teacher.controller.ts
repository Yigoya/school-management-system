import { Request, Response } from 'express';
import { Teacher, TeacherCreate, TeacherFilter } from '../models/teacher.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class TeacherController extends BaseController {
  /**
   * Create a new teacher (Admin only)
   * @route POST /api/v1/teachers
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const teacherData: TeacherCreate = req.body;

      // Create teacher (which also creates a staff record)
      const teacher = await Teacher.create(teacherData);

      // Log teacher creation
      logger.info(`Teacher created: ${teacher.id}`, {
        userId: req.user?.userId,
        action: 'TEACHER_CREATE',
        teacherId: teacher.id,
      });

      return this.sendSuccess(
        res,
        {
          teacherId: teacher.id,
          name: teacher.name,
          subjectAreas: teacher.subjectAreas,
          teachingLevels: teacher.teachingLevels
        },
        201,
        'Teacher registered successfully'
      );
    } catch (error) {
      logger.error(`Error creating teacher: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error registering teacher',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get teacher by ID (Admin, Teacher)
   * @route GET /api/v1/teachers/:id
   */
  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';
      const isOwnProfile = req.user?.userId === id;

      // Check if user has permission to access teacher data
      if (!isAdmin && !isTeacher && !isOwnProfile) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Get teacher
      const teacher = await Teacher.findById(id);

      if (!teacher) {
        return this.sendError(res, 404, 'Teacher not found');
      }

      // Return full data
      return this.sendSuccess(res, teacher);
    } catch (error) {
      logger.error(`Error getting teacher: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_GET_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving teacher',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get teachers with filters (Admin, Teacher)
   * @route GET /api/v1/teachers
   */
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';

      // Only admin and teachers can list other teachers
      if (!isAdmin && !isTeacher) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Parse query parameters
      const filter: TeacherFilter = {
        subjectArea: req.query.subjectArea as any,
        teachingLevel: req.query.teachingLevel as any,
        minExperience: req.query.minExperience ? parseInt(req.query.minExperience as string, 10) : undefined,
        certification: req.query.certification as string,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered teachers
      const { teachers, total, page, limit } = await Teacher.findAll(filter);

      // Log teachers list access
      logger.info(`Teachers list accessed`, {
        userId: req.user?.userId,
        action: 'TEACHER_LIST_ACCESS',
        filter,
      });

      return this.sendSuccess(res, {
        teachers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error listing teachers: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_LIST_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving teachers',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Update teacher information (Admin only, or self for limited fields)
   * @route PUT /api/v1/teachers/:id
   */
  async update(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const isAdmin = req.user?.role === 'ADMIN';
      const isOwnProfile = req.user?.userId === id;

      // Only admins can update all fields
      // Teachers can only update certain fields of their own profile
      if (!isAdmin && !isOwnProfile) {
        return this.sendError(res, 403, 'Access denied');
      }

      // If not admin but own profile, restrict updateable fields
      if (!isAdmin && isOwnProfile) {
        // Filter updateData to only allow certain fields
        const allowedFields = ['phone', 'availability', 'certifications'];
        const forbiddenUpdates = Object.keys(updateData).filter(
          key => !allowedFields.includes(key)
        );

        if (forbiddenUpdates.length > 0) {
          return this.sendError(
            res, 
            403, 
            `You can only update: ${allowedFields.join(', ')}`
          );
        }
      }

      // Update teacher
      const teacher = await Teacher.update(id, updateData);

      if (!teacher) {
        return this.sendError(res, 404, 'Teacher not found');
      }

      // Log teacher update
      logger.info(`Teacher updated: ${id}`, {
        userId: req.user?.userId,
        action: 'TEACHER_UPDATE',
        teacherId: id,
        fields: Object.keys(updateData),
      });

      return this.sendSuccess(
        res,
        teacher,
        200,
        'Teacher updated successfully'
      );
    } catch (error) {
      logger.error(`Error updating teacher: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_UPDATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error updating teacher',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Soft delete a teacher (Admin only)
   * @route DELETE /api/v1/teachers/:id
   */
  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      // Delete teacher (soft delete)
      const success = await Teacher.delete(id);

      if (!success) {
        return this.sendError(res, 404, 'Teacher not found');
      }

      // Log teacher deletion
      logger.info(`Teacher deleted: ${id}`, {
        userId: req.user?.userId,
        action: 'TEACHER_DELETE',
        teacherId: id,
      });

      return this.sendSuccess(res, null, 200, 'Teacher deleted successfully');
    } catch (error) {
      logger.error(`Error deleting teacher: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_DELETE_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error deleting teacher',
        { error: (error as Error).message }
      );
    }
  }
  
  /**
   * Get teachers by subject area
   * @route GET /api/v1/teachers/subject/:subjectArea
   */
  async getBySubject(req: Request, res: Response): Promise<Response> {
    try {
      const { subjectArea } = req.params;
      
      // Parse query parameters
      const filter: TeacherFilter = {
        subjectArea: subjectArea as any,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered teachers
      const { teachers, total, page, limit } = await Teacher.findAll(filter);

      return this.sendSuccess(res, {
        teachers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error getting teachers by subject: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_GET_BY_SUBJECT_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving teachers by subject',
        { error: (error as Error).message }
      );
    }
  }
  
  /**
   * Get teachers by teaching level
   * @route GET /api/v1/teachers/level/:teachingLevel
   */
  async getByLevel(req: Request, res: Response): Promise<Response> {
    try {
      const { teachingLevel } = req.params;
      
      // Parse query parameters
      const filter: TeacherFilter = {
        teachingLevel: teachingLevel as any,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered teachers
      const { teachers, total, page, limit } = await Teacher.findAll(filter);

      return this.sendSuccess(res, {
        teachers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error getting teachers by level: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'TEACHER_GET_BY_LEVEL_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving teachers by level',
        { error: (error as Error).message }
      );
    }
  }
} 