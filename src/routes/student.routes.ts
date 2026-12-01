import { Router } from 'express';
import { StudentController, studentUpload } from '../controllers/student.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createStudentSchema,
  updateStudentSchema,
  filterStudentSchema,
} from '../validations/student.validation';

const router = Router();
const studentController = new StudentController();

/**
 * @route POST /api/v1/students/
 * @desc Register a new student (Admin only)
 * @access Private/Admin
 */
router.post(
  '/',
  authenticate,
  restrictTo(['ADMIN']),
  studentUpload.single('photo'),
  validate(createStudentSchema),
  studentController.create.bind(studentController)
);

/**
 * @route GET /api/v1/students
 * @desc Get list of students with filtering and pagination
 * @access Private/Admin/Teacher
 */
router.get(
  '/',
  authenticate,
  restrictTo(['ADMIN', 'TEACHER']),
  validate(filterStudentSchema, 'query'),
  studentController.getAll.bind(studentController)
);

/**
 * @route GET /api/v1/students/:id
 * @desc Get student by ID
 * @access Private/Admin/Teacher/Own Student
 */
router.get(
  '/:id',
  authenticate,
  studentController.getById.bind(studentController)
);

/**
 * @route PUT /api/v1/students/:id
 * @desc Update student information
 * @access Private/Admin
 */
router.put(
  '/:id',
  authenticate,
  restrictTo(['ADMIN']),
  studentUpload.single('photo'),
  validate(updateStudentSchema),
  studentController.update.bind(studentController)
);

/**
 * @route DELETE /api/v1/students/:id
 * @desc Soft delete a student
 * @access Private/Admin
 */
router.delete(
  '/:id',
  authenticate,
  restrictTo(['ADMIN']),
  studentController.delete.bind(studentController)
);

/**
 * @route POST /api/v1/students/:id/photo
 * @desc Upload student photo
 * @access Private/Admin
 */
router.post(
  '/:id/photo',
  authenticate,
  restrictTo(['ADMIN']),
  studentUpload.single('photo'),
  studentController.uploadPhoto.bind(studentController)
);

export default router; 