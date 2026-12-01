import { Router } from 'express';
import { GradeController } from '../controllers/grade.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createGradeSchema,
  updateGradeRequestSchema,
  processApprovalSchema,
  filterGradeSchema,
} from '../validations/grade.validation';

const router = Router();
const gradeController = new GradeController();

/**
 * @route POST /api/v1/grades
 * @desc Create a new grade
 * @access Private/Teacher
 */
router.post(
  '/',
  authenticate,
  restrictTo(['TEACHER']),
  validate(createGradeSchema),
  gradeController.create.bind(gradeController)
);

/**
 * @route GET /api/v1/grades/student/:studentId
 * @desc Get grades for a specific student (Teacher or the Student)
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/student/:studentId',
  authenticate,
  validate(filterGradeSchema, 'query'),
  gradeController.getStudentGrades.bind(gradeController)
);

/**
 * @route GET /api/v1/grades/pending
 * @desc Get pending grade updates
 * @access Private/Admin
 */
router.get(
  '/pending',
  authenticate,
  restrictTo(['ADMIN']),
  gradeController.getPendingApprovals.bind(gradeController)
);

/**
 * @route GET /api/v1/grades/:id
 * @desc Get grade by ID
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/:id',
  authenticate,
  gradeController.getById.bind(gradeController)
);

/**
 * @route PUT /api/v1/grades/:id
 * @desc Request grade update (Teacher only)
 * @access Private/Teacher
 */
router.put(
  '/:id',
  authenticate,
  restrictTo(['TEACHER']),
  validate(updateGradeRequestSchema),
  gradeController.requestUpdate.bind(gradeController)
);

/**
 * @route POST /api/v1/grades/approve/:pendingId
 * @desc Approve or reject grade update
 * @access Private/Admin
 */
router.post(
  '/approve/:pendingId',
  authenticate,
  restrictTo(['ADMIN']),
  validate(processApprovalSchema),
  gradeController.processApproval.bind(gradeController)
);

export default router; 