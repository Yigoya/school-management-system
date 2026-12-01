import express from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();

/**
 * @route POST /api/v1/reports
 * @desc Create a new report
 * @access Private
 */
router.post('/', asyncHandler(authenticate), asyncHandler(ReportController.createReport));

/**
 * @route GET /api/v1/reports
 * @desc Get all reports with filtering
 * @access Private
 */
router.get('/', asyncHandler(authenticate), asyncHandler(ReportController.getReports));

/**
 * @route GET /api/v1/reports/:id
 * @desc Get report by ID (Admin or report creator)
 * @access Private
 */
router.get('/:id', asyncHandler(authenticate), asyncHandler(ReportController.getReport));

/**
 * @route DELETE /api/v1/reports/:id
 * @desc Delete a report
 * @access Private
 */
router.delete('/:id', asyncHandler(authenticate), asyncHandler(ReportController.deleteReport));

/**
 * @route GET /api/v1/reports/:id/download
 * @desc Get report download URL
 * @access Private
 */
router.get('/:id/download', asyncHandler(authenticate), asyncHandler(ReportController.getReportDownloadUrl));

/**
 * @route POST /api/v1/reports/student-progress
 * @desc Generate student progress report
 * @access Private
 */
router.post('/student-progress', asyncHandler(authenticate), asyncHandler(ReportController.generateStudentProgressReport));

/**
 * @route POST /api/v1/reports/attendance
 * @desc Generate attendance report
 * @access Private
 */
router.post('/attendance', asyncHandler(authenticate), asyncHandler(ReportController.generateAttendanceReport));

/**
 * @route POST /api/v1/reports/grades
 * @desc Generate grades report
 * @access Private
 */
router.post('/grades', asyncHandler(authenticate), asyncHandler(ReportController.generateGradesReport));

/**
 * @route POST /api/v1/reports/inmate
 * @desc Generate inmate report
 * @access Private/Admin,Teacher
 */
router.post('/inmate', asyncHandler(authenticate), asyncHandler(restrictTo(['ADMIN', 'TEACHER'])), asyncHandler(ReportController.generateInmateReport));

export default router; 