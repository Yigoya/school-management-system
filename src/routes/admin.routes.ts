import express from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import { isSuperAdmin } from '../middleware/superadmin.middleware';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();

// All admin routes require authentication
router.use(asyncHandler(authenticate));

// Admin routes - require ADMIN role at minimum
router.use(asyncHandler(restrictTo(['ADMIN'])));

/**
 * @route POST /api/v1/admin/admins
 * @desc Create a new admin (Super-Admin only)
 * @access Private/Super-Admin
 */
router.post('/admins', asyncHandler(isSuperAdmin), asyncHandler(AdminController.createAdmin));

/**
 * @route GET /api/v1/admin/admins
 * @desc Get all admins (Super-Admin only)
 * @access Private/Super-Admin
 */
router.get('/admins', asyncHandler(isSuperAdmin), asyncHandler(AdminController.getAdmins));

/**
 * @route GET /api/v1/admin/admins/:id
 * @desc Get admin by ID (Super-Admin only)
 * @access Private/Super-Admin
 */
router.get('/admins/:id', asyncHandler(isSuperAdmin), asyncHandler(AdminController.getAdmin));

/**
 * @route PUT /api/v1/admin/admins/:id
 * @desc Update admin (Super-Admin only)
 * @access Private/Super-Admin
 */
router.put('/admins/:id', asyncHandler(isSuperAdmin), asyncHandler(AdminController.updateAdmin));

/**
 * @route DELETE /api/v1/admin/admins/:id
 * @desc Delete admin (Super-Admin only)
 * @access Private/Super-Admin
 */
router.delete('/admins/:id', asyncHandler(isSuperAdmin), asyncHandler(AdminController.deleteAdmin));

/**
 * @route POST /api/v1/admin/settings
 * @desc Update system settings (Super-Admin only)
 * @access Private/Super-Admin
 */
router.post('/settings', asyncHandler(isSuperAdmin), asyncHandler(AdminController.updateSettings));

/**
 * @route GET /api/v1/admin/settings
 * @desc Get all settings (Admin)
 * @access Private/Admin
 */
router.get('/settings', asyncHandler(AdminController.getSettings));

/**
 * @route GET /api/v1/admin/settings/:key
 * @desc Get settings by key (Admin)
 * @access Private/Admin
 */
router.get('/settings/:key', asyncHandler(AdminController.getSettingsByKey));

/**
 * @route POST /api/v1/admin/settings/initialize
 * @desc Initialize default settings (Super-Admin only)
 * @access Private/Super-Admin
 */
router.post('/settings/initialize', asyncHandler(isSuperAdmin), asyncHandler(AdminController.initializeDefaultSettings));

export default router; 