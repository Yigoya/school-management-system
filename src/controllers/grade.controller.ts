import { Request, Response } from 'express';
import { Grade, GradeCreate, GradeFilter } from '../models/grade.model';
import { PendingApproval, PendingApprovalCreate, ApprovalStatus } from '../models/pending_approval.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class GradeController extends BaseController {
  /**
   * Create a new grade entry (Teacher only)
   * @route POST /api/v1/grades
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const gradeData: GradeCreate = {
        ...req.body,
        teacherId: req.user?.userId, // Set teacher ID from authenticated user
      };

      // Create grade
      const grade = await Grade.create(gradeData);

      // Log grade creation
      logger.info(`Grade created for student: ${grade.studentId}, course: ${grade.courseId}`, {
        userId: req.user?.userId,
        action: 'GRADE_CREATE',
        studentId: grade.studentId,
        courseId: grade.courseId,
        marks: grade.marks,
      });

      return this.sendSuccess(
        res,
        {
          gradeId: grade.id,
          studentId: grade.studentId,
          courseId: grade.courseId,
          marks: grade.marks,
          grade: grade.grade,
        },
        201,
        'Grade recorded successfully'
      );
    } catch (error) {
      logger.error(`Error creating grade: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'GRADE_CREATE_ERROR',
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
        'Error recording grade',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get grades for a specific student (Teacher or the Student)
   * @route GET /api/v1/grades/student/:studentId
   */
  async getStudentGrades(req: Request, res: Response): Promise<Response> {
    try {
      const { studentId } = req.params;
      const { courseId } = req.query;
      const userRole = req.user?.role;
      const userId = req.user?.userId;

      // For student role, verify they are accessing their own grades
      if (userRole === 'STUDENT' && userId !== studentId) {
        return this.sendError(
          res,
          403,
          'Access denied. Students can only view their own grades'
        );
      }

      // Set up filter
      const filter: GradeFilter = {
        studentId,
        ...(courseId && { courseId: courseId as string }),
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get grades
      const { grades, total, page, limit } = await Grade.findAll(filter);

      // Log grades access
      logger.info(`Grades accessed for student: ${studentId}`, {
        userId: req.user?.userId,
        action: 'GRADES_ACCESS',
        studentId,
        courseId: courseId as string,
      });

      return this.sendSuccess(res, {
        grades,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving grades: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'GRADES_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving grades',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get grade by ID
   * @route GET /api/v1/grades/:id
   */
  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const userRole = req.user?.role;
      const userId = req.user?.userId;

      // Get grade
      const grade = await Grade.findById(id);

      if (!grade) {
        return this.sendError(res, 404, 'Grade not found');
      }

      // For student role, verify they are accessing their own grade
      if (userRole === 'STUDENT' && userId !== grade.studentId) {
        return this.sendError(
          res,
          403,
          'Access denied. Students can only view their own grades'
        );
      }

      // Log grade access
      logger.info(`Grade accessed: ${id}`, {
        userId: req.user?.userId,
        action: 'GRADE_ACCESS',
        gradeId: id,
      });

      return this.sendSuccess(res, grade);
    } catch (error) {
      logger.error(`Error retrieving grade: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'GRADE_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving grade',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Request grade update (Teacher only)
   * @route PUT /api/v1/grades/:id
   */
  async requestUpdate(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const { marks, reason } = req.body;
      const teacherId = req.user?.userId;

      // Check if grade exists
      const grade = await Grade.findById(id);
      if (!grade) {
        return this.sendError(res, 404, 'Grade not found');
      }

      // Create pending approval
      const approvalData: PendingApprovalCreate = {
        gradeId: id,
        teacherId: teacherId!,
        newMarks: marks,
        reason,
      };

      const pendingApproval = await PendingApproval.create(approvalData);

      // Log grade update request
      logger.info(`Grade update requested: ${id}`, {
        userId: req.user?.userId,
        action: 'GRADE_UPDATE_REQUEST',
        gradeId: id,
        currentMarks: grade.marks,
        requestedMarks: marks,
        pendingId: pendingApproval.id,
      });

      return this.sendSuccess(
        res,
        {
          message: 'Update pending approval',
          pendingId: pendingApproval.id,
          gradeId: id,
          currentMarks: grade.marks,
          requestedMarks: marks,
        },
        200,
        'Grade update requested and pending approval'
      );
    } catch (error) {
      logger.error(`Error requesting grade update: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'GRADE_UPDATE_REQUEST_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already a pending approval')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error requesting grade update',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get pending grade updates (Admin only)
   * @route GET /api/v1/grades/pending
   */
  async getPendingApprovals(req: Request, res: Response): Promise<Response> {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

      // Get pending approvals
      const { pendingApprovals, total, page: currentPage, limit: itemsPerPage } = 
        await PendingApproval.findAll(page, limit);

      // Log pending approvals access
      logger.info('Pending grade approvals accessed', {
        userId: req.user?.userId,
        action: 'PENDING_APPROVALS_ACCESS',
      });

      return this.sendSuccess(res, {
        pendingApprovals,
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage),
      });
    } catch (error) {
      logger.error(`Error retrieving pending approvals: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'PENDING_APPROVALS_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving pending approvals',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Approve or reject grade update (Admin only)
   * @route POST /api/v1/grades/approve/:pendingId
   */
  async processApproval(req: Request, res: Response): Promise<Response> {
    try {
      const { pendingId } = req.params;
      const { status } = req.body;
      const adminId = req.user?.userId;

      // Process approval
      const result = await PendingApproval.processApproval(pendingId, {
        status: status as ApprovalStatus,
        adminId: adminId!,
      });

      // Log approval processing
      logger.info(`Grade update ${status.toLowerCase()}: ${pendingId}`, {
        userId: req.user?.userId,
        action: `GRADE_UPDATE_${status}`,
        pendingId,
        status,
      });

      const message = status === ApprovalStatus.APPROVED
        ? 'Grade update approved and applied'
        : 'Grade update rejected';

      return this.sendSuccess(
        res,
        result,
        200,
        message
      );
    } catch (error) {
      logger.error(`Error processing approval: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'GRADE_APPROVAL_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      if ((error as Error).message.includes('already been processed')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error processing grade update approval',
        { error: (error as Error).message }
      );
    }
  }
} 