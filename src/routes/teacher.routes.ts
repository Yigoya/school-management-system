import { Router } from 'express';
import { TeacherController } from '../controllers/teacher.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createTeacherSchema,
  updateTeacherSchema,
  filterTeacherSchema,
} from '../validations/teacher.validation';

const router = Router();
const teacherController = new TeacherController();

/**
 * @route POST /api/v1/teachers
 * @desc Register a new teacher (Admin only)
 * @access Private/Admin
 */
router.post(
  '/',
  authenticate,
  restrictTo(['ADMIN']),
  validate(createTeacherSchema),
  teacherController.create.bind(teacherController)
);

/**
 * @route GET /api/v1/teachers
 * @desc Get list of teachers with filtering and pagination
 * @access Private/Admin/Teacher
 */
router.get(
  '/',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  validate(filterTeacherSchema, 'query'),
  teacherController.getAll.bind(teacherController)
);

/**
 * @route GET /api/v1/teachers/subject/:subjectArea
 * @desc Get teachers by subject area
 * @access Private/Admin/Teacher
 */
router.get(
  '/subject/:subjectArea',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  teacherController.getBySubject.bind(teacherController)
);

/**
 * @route GET /api/v1/teachers/level/:teachingLevel
 * @desc Get teachers by teaching level
 * @access Private/Admin/Teacher
 */
router.get(
  '/level/:teachingLevel',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  teacherController.getByLevel.bind(teacherController)
);

/**
 * @route GET /api/v1/teachers/:id
 * @desc Get teacher by ID
 * @access Private/Admin/Teacher/Self
 */
router.get(
  '/:id',
  authenticate,
  teacherController.getById.bind(teacherController)
);

/**
 * @route PUT /api/v1/teachers/:id
 * @desc Update teacher information (Admin for all fields, Teacher for their own limited fields)
 * @access Private/Admin/Self(limited)
 */
router.put(
  '/:id',
  authenticate,
  validate(updateTeacherSchema),
  teacherController.update.bind(teacherController)
);

/**
 * @route DELETE /api/v1/teachers/:id
 * @desc Soft delete a teacher
 * @access Private/Admin
 */
router.delete(
  '/:id',
  authenticate,
  restrictTo(['ADMIN']),
  teacherController.delete.bind(teacherController)
);

export default router; 