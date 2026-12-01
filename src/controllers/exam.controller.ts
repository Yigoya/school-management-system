import { Request, Response } from 'express';
import { Exam, ExamCreate, ExamFilter } from '../models/exam.model';
import { ExamResult, ExamResultCreate } from '../models/exam_result.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class ExamController extends BaseController {
  /**
   * Create a new exam (Admin/Teacher only)
   * @route POST /api/v1/exams
   */
  async createExam(req: Request, res: Response): Promise<Response> {
    try {
      // Prepare exam data
      const examData: ExamCreate = {
        ...req.body,
        date: new Date(req.body.date), // Convert string date to Date object
      };

      // Create exam
      const exam = await Exam.create(examData);

      // Log exam creation
      logger.info(`Exam created for course: ${exam.courseId}, type: ${exam.type}`, {
        userId: req.user?.userId,
        action: 'EXAM_CREATE',
        courseId: exam.courseId,
        examType: exam.type,
      });

      return this.sendSuccess(
        res,
        {
          examId: exam.id,
          courseId: exam.courseId,
          type: exam.type,
          date: exam.date,
          time: exam.time,
          location: exam.location,
        },
        201,
        'Exam created successfully'
      );
    } catch (error) {
      logger.error(`Error creating exam: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'EXAM_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error creating exam',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * List exams with optional filtering (Admin/Teacher/Student)
   * @route GET /api/v1/exams
   */
  async listExams(req: Request, res: Response): Promise<Response> {
    try {
      // Set up filter
      const filter: ExamFilter = {
        courseId: req.query.courseId as string,
        type: req.query.type as any,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Add date filtering if provided
      if (req.query.startDate) {
        filter.startDate = new Date(req.query.startDate as string);
      }
      if (req.query.endDate) {
        filter.endDate = new Date(req.query.endDate as string);
      }

      // Get exams
      const { exams, total, page, limit } = await Exam.findAll(filter);

      // Log exams access
      logger.info(`Exams list accessed`, {
        userId: req.user?.userId,
        action: 'EXAMS_ACCESS',
        filters: filter,
      });

      return this.sendSuccess(res, {
        exams,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving exams: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'EXAMS_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving exams',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Enter exam results (Teacher only)
   * @route POST /api/v1/exams/:examId/results
   */
  async recordExamResult(req: Request, res: Response): Promise<Response> {
    try {
      const { examId } = req.params;
      
      // Verify exam exists
      const exam = await Exam.findById(examId);
      if (!exam) {
        return this.sendError(res, 404, 'Exam not found');
      }
      
      // Prepare exam result data
      const resultData: ExamResultCreate = {
        examId,
        studentId: req.body.studentId,
        marks: req.body.marks,
      };

      // Create/update result and sync with grades
      const result = await ExamResult.createOrUpdate(resultData);

      // Log result creation
      logger.info(`Exam result recorded for student: ${result.studentId}, exam: ${examId}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULT_RECORD',
        examId,
        studentId: result.studentId,
        marks: result.marks,
      });

      return this.sendSuccess(
        res,
        {
          resultId: result.id,
          studentId: result.studentId,
          marks: result.marks,
          grade: result.grade,
        },
        201,
        'Exam result recorded successfully'
      );
    } catch (error) {
      logger.error(`Error recording exam result: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULT_RECORD_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('not found')) {
        return this.sendError(res, 404, (error as Error).message);
      }

      if ((error as Error).message.includes('must be between')) {
        return this.sendError(res, 400, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error recording exam result',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * View student exam results (Teacher/Student)
   * @route GET /api/v1/exams/results/student/:studentId
   */
  async getStudentResults(req: Request, res: Response): Promise<Response> {
    try {
      const { studentId } = req.params;
      const userRole = req.user?.role;
      const userId = req.user?.userId;

      // For student role, verify they are accessing their own results
      if (userRole === 'STUDENT' && userId !== studentId) {
        return this.sendError(
          res,
          403,
          'Access denied. Students can only view their own exam results'
        );
      }

      // Set up filter
      const filter = {
        examId: req.query.examId as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get student exam results
      const { results, total, page, limit } = await ExamResult.findByStudent(studentId, filter);

      // Log results access
      logger.info(`Exam results accessed for student: ${studentId}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULTS_ACCESS',
        studentId,
        examId: filter.examId,
      });

      return this.sendSuccess(res, {
        results,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving exam results: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULTS_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving exam results',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * View exam results for a specific exam (Teacher only)
   * @route GET /api/v1/exams/:examId/results
   */
  async getExamResults(req: Request, res: Response): Promise<Response> {
    try {
      const { examId } = req.params;
      
      // Verify exam exists
      const exam = await Exam.findById(examId);
      if (!exam) {
        return this.sendError(res, 404, 'Exam not found');
      }

      // Set up filter
      const filter = {
        studentId: req.query.studentId as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get exam results
      const { results, total, page, limit } = await ExamResult.findByExam(examId, filter);

      // Log results access
      logger.info(`Exam results accessed for exam: ${examId}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULTS_ACCESS',
        examId,
      });

      return this.sendSuccess(res, {
        results,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error retrieving exam results: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'EXAM_RESULTS_ACCESS_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving exam results',
        { error: (error as Error).message }
      );
    }
  }
} 