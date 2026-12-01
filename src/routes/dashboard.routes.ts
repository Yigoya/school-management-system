import express from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();

/**
 * @route GET /api/v1/dashboard
 * @desc Get dashboard data based on user role
 * @access Private (All users)
 */
router.get('/', asyncHandler(authenticate), asyncHandler(DashboardController.getDashboard));

/**
 * @route GET /api/v1/dashboard/notifications
 * @desc Get user notifications
 * @access Private (All users)
 */
router.get('/notifications', asyncHandler(authenticate), asyncHandler(DashboardController.getNotifications));

/**
 * @route POST /api/v1/dashboard/notifications/:id/read
 * @desc Mark notification as read
 * @access Private (All users)
 */
router.post('/notifications/:id/read', asyncHandler(authenticate), asyncHandler(DashboardController.markNotificationAsRead));

export default router; 