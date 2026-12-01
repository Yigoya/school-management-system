import express from 'express';
import { StatisticsController } from '../controllers/statistics.controller';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();

/**
 * @route GET /api/v1/statistics/dashboard
 * @desc Get dashboard overview statistics
 * @access Private
 */
router.get('/dashboard', asyncHandler(authenticate), asyncHandler(StatisticsController.getDashboardStats));

/**
 * @route GET /api/v1/statistics/enrollment
 * @desc Get enrollment statistics
 * @access Private
 */
router.get('/enrollment', asyncHandler(authenticate), asyncHandler(restrictTo(['ADMIN', 'TEACHER'])), asyncHandler(StatisticsController.getEnrollmentStats));

/**
 * @route GET /api/v1/statistics/performance
 * @desc Get performance statistics
 * @access Private
 */
router.get('/performance', asyncHandler(authenticate), asyncHandler(restrictTo(['ADMIN', 'TEACHER'])), asyncHandler(StatisticsController.getPerformanceStats));

/**
 * @route GET /api/v1/statistics/inmates
 * @desc Get inmate education statistics
 * @access Private
 */
router.get('/inmates', asyncHandler(authenticate), asyncHandler(restrictTo(['ADMIN', 'TEACHER'])), asyncHandler(StatisticsController.getInmateEducationStats));

/**
 * @route GET /api/v1/statistics/teachers
 * @desc Get teacher statistics
 * @access Private
 */
router.get('/teachers', asyncHandler(authenticate), asyncHandler(restrictTo(['ADMIN', 'TEACHER'])), asyncHandler(StatisticsController.getTeacherStats));

export default router; 