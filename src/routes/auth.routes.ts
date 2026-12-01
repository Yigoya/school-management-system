import express from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
  changePasswordSchema,
} from '../validations/auth.validation';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();
const authController = new AuthController();

/**
 * @route POST /api/v1/auth/register
 * @desc Register a new user (Admin only)
 * @access Private/Admin
 */
router.post(
  '/register',
  // authenticate,
  // restrictTo(['ADMIN']),
  asyncHandler(validate(registerSchema)),
  asyncHandler(authController.register.bind(authController))
);

/**
 * @route POST /api/v1/auth/login
 * @desc Login a user
 * @access Public
 */
router.post('/login', asyncHandler(validate(loginSchema)), asyncHandler(authController.login.bind(authController)));

/**
 * @route POST /api/v1/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', asyncHandler(validate(refreshTokenSchema)), asyncHandler(authController.refreshToken.bind(authController)));

/**
 * @route POST /api/v1/auth/logout
 * @desc Logout a user
 * @access Public
 */
router.post('/logout', asyncHandler(validate(logoutSchema)), asyncHandler(authController.logout.bind(authController)));

/**
 * @route POST /api/v1/auth/logout-all
 * @desc Logout from all devices
 * @access Private
 */
router.post('/logout-all', asyncHandler(authenticate), asyncHandler(authController.logoutAll.bind(authController)));

/**
 * @route POST /api/v1/auth/change-password
 * @desc Change user password
 * @access Private
 */
router.post(
  '/change-password',
  asyncHandler(authenticate),
  asyncHandler(validate(changePasswordSchema)),
  asyncHandler(authController.changePassword.bind(authController))
);

export default router; 