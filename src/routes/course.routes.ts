import { Router } from 'express';
import { CourseController } from '../controllers/course.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createCourseSchema,
  updateCourseSchema,
  filterCourseSchema,
} from '../validations/course.validation';

const router = Router();
const courseController = new CourseController();

/**
 * @route POST /api/v1/courses
 * @desc Create a new course
 * @access Private/Admin
 */
router.post(
  '/',
  authenticate,
  restrictTo(['ADMIN']),
  validate(createCourseSchema),
  courseController.create.bind(courseController)
);

/**
 * @route GET /api/v1/courses
 * @desc Get list of courses with filtering and pagination
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/',
  authenticate,
  validate(filterCourseSchema, 'query'),
  courseController.getAll.bind(courseController)
);

/**
 * @route GET /api/v1/courses/:id
 * @desc Get course by ID
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/:id',
  authenticate,
  courseController.getById.bind(courseController)
);

/**
 * @route PUT /api/v1/courses/:id
 * @desc Update course information
 * @access Private/Admin
 */
router.put(
  '/:id',
  authenticate,
  restrictTo(['ADMIN']),
  validate(updateCourseSchema),
  courseController.update.bind(courseController)
);

/**
 * @route DELETE /api/v1/courses/:id
 * @desc Soft delete a course
 * @access Private/Admin
 */
router.delete(
  '/:id',
  authenticate,
  restrictTo(['ADMIN']),
  courseController.delete.bind(courseController)
);

export default router; 