import express from 'express';
import { StaffController } from '../controllers/staff.controller';
import { validate } from '../middleware/validation.middleware';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import {
  createStaffSchema,
  updateStaffSchema,
  filterStaffSchema,
} from '../validations/staff.validation';
import { asyncHandler } from '../utils/router-types';

const router = express.Router();
const staffController = new StaffController();

/**
 * @route POST /api/v1/staff
 * @desc Register a new staff (Admin only)
 * @access Private/Admin
 */
router.post(
  '/',
  asyncHandler(authenticate),
  asyncHandler(restrictTo(['ADMIN'])),
  asyncHandler(validate(createStaffSchema)),
  asyncHandler(staffController.create.bind(staffController))
);

/**
 * @route GET /api/v1/staff
 * @desc Get list of staff with filtering and pagination
 * @access Private/Admin/Teacher
 */
router.get(
  '/',
  asyncHandler(authenticate),
  asyncHandler(restrictTo(['ADMIN', 'TEACHER'])),
  asyncHandler(validate(filterStaffSchema, 'query')),
  asyncHandler(staffController.getAll.bind(staffController))
);

/**
 * @route GET /api/v1/staff/:id
 * @desc Get staff by ID
 * @access Private/Admin/Teacher
 */
router.get(
  '/:id',
  asyncHandler(authenticate),
  asyncHandler(restrictTo(['ADMIN', 'TEACHER'])),
  asyncHandler(staffController.getById.bind(staffController))
);

/**
 * @route PUT /api/v1/staff/:id
 * @desc Update staff information
 * @access Private/Admin
 */
router.put(
  '/:id',
  asyncHandler(authenticate),
  asyncHandler(restrictTo(['ADMIN'])),
  asyncHandler(validate(updateStaffSchema)),
  asyncHandler(staffController.update.bind(staffController))
);

/**
 * @route DELETE /api/v1/staff/:id
 * @desc Soft delete a staff
 * @access Private/Admin
 */
router.delete(
  '/:id',
  asyncHandler(authenticate),
  asyncHandler(restrictTo(['ADMIN'])),
  asyncHandler(staffController.delete.bind(staffController))
);

export default router; 