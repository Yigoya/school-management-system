import { Router } from 'express';
import { ExamController } from '../controllers/exam.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createExamSchema,
  updateExamSchema,
  examResultSchema,
  filterExamSchema,
  filterExamResultSchema,
} from '../validations/exam.validation';

const router = Router();
const examController = new ExamController();

/**
 * @route POST /api/v1/exams
 * @desc Create a new exam
 * @access Private/Admin/Teacher
 */
router.post(
  '/',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  validate(createExamSchema),
  examController.createExam.bind(examController)
);

/**
 * @route GET /api/v1/exams
 * @desc List exams with optional filtering
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/',
  authenticate,
  validate(filterExamSchema, 'query'),
  examController.listExams.bind(examController)
);

/**
 * @route POST /api/v1/exams/:examId/results
 * @desc Enter exam results
 * @access Private/Teacher
 */
router.post(
  '/:examId/results',
  authenticate,
  restrictTo(['TEACHER']),
  validate(examResultSchema),
  examController.recordExamResult.bind(examController)
);

/**
 * @route GET /api/v1/exams/:examId/results
 * @desc Get exam results for a specific exam
 * @access Private/Teacher
 */
router.get(
  '/:examId/results',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  validate(filterExamResultSchema, 'query'),
  examController.getExamResults.bind(examController)
);

/**
 * @route GET /api/v1/exams/results/student/:studentId
 * @desc Get student exam results
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/results/student/:studentId',
  authenticate,
  validate(filterExamResultSchema, 'query'),
  examController.getStudentResults.bind(examController)
);

export default router; 