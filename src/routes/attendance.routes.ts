import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createAttendanceSchema,
  bulkAttendanceSchema,
  filterAttendanceSchema,
} from '../validations/attendance.validation';

const router = Router();
const attendanceController = new AttendanceController();

/**
 * @route POST /api/v1/attendance
 * @desc Create a new attendance record
 * @access Private/Teacher
 */
router.post(
  '/',
  authenticate,
  restrictTo(['TEACHER']),
  validate(createAttendanceSchema),
  attendanceController.create.bind(attendanceController)
);

/**
 * @route POST /api/v1/attendance/bulk
 * @desc Create bulk attendance records
 * @access Private/Teacher
 */
router.post(
  '/bulk',
  authenticate,
  restrictTo(['TEACHER']),
  validate(bulkAttendanceSchema),
  attendanceController.createBulk.bind(attendanceController)
);

/**
 * @route GET /api/v1/attendance/student/:studentId
 * @desc Get attendance records for a specific student
 * @access Private/Admin/Teacher/Student
 */
router.get(
  '/student/:studentId',
  authenticate,
  validate(filterAttendanceSchema, 'query'),
  attendanceController.getStudentAttendance.bind(attendanceController)
);

/**
 * @route GET /api/v1/attendance/course/:courseId
 * @desc Get attendance records for a specific course
 * @access Private/Teacher
 */
router.get(
  '/course/:courseId',
  authenticate,
  restrictTo(['TEACHER', 'ADMIN']),
  validate(filterAttendanceSchema, 'query'),
  attendanceController.getCourseAttendance.bind(attendanceController)
);

export default router; 