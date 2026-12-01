import { Request, Response } from 'express';
import { Staff, StaffCreate, StaffFilter } from '../models/staff.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';

export class StaffController extends BaseController {
  /**
   * Create a new staff (Admin only)
   * @route POST /api/v1/staff
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const staffData: StaffCreate = req.body;

      // Create staff
      const staff = await Staff.create(staffData);

      // Log staff creation
      logger.info(`Staff created: ${staff.id}`, {
        userId: req.user?.userId,
        action: 'STAFF_CREATE',
        staffId: staff.id,
      });

      return this.sendSuccess(
        res,
        {
          staffId: staff.id,
          name: staff.name,
          role: staff.role,
        },
        201,
        'Staff registered successfully'
      );
    } catch (error) {
      logger.error(`Error creating staff: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STAFF_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error registering staff',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get staff by ID (Admin, Teacher)
   * @route GET /api/v1/staff/:id
   */
  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';

      // Check if user has permission to access staff data
      if (!isAdmin && !isTeacher) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Get staff
      const staff = await Staff.findById(id);

      if (!staff) {
        return this.sendError(res, 404, 'Staff not found');
      }

      // Return full data
      return this.sendSuccess(res, staff);
    } catch (error) {
      logger.error(`Error getting staff: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STAFF_GET_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving staff',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get staff with filters (Admin, Teacher)
   * @route GET /api/v1/staff
   */
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';

      // Only admin and teachers can list staff
      if (!isAdmin && !isTeacher) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Parse query parameters
      const filter: StaffFilter = {
        role: req.query.role as any,
        department: req.query.department as string,
        employmentStatus: req.query.employmentStatus as any,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered staff
      const { staff, total, page, limit } = await Staff.findAll(filter);

      // Log staff list access
      logger.info(`Staff list accessed`, {
        userId: req.user?.userId,
        action: 'STAFF_LIST_ACCESS',
        filter,
      });

      return this.sendSuccess(res, {
        staff,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error listing staff: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STAFF_LIST_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving staff',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Update staff information (Admin only)
   * @route PUT /api/v1/staff/:id
   */
  async update(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Update staff
      const staff = await Staff.update(id, updateData);

      if (!staff) {
        return this.sendError(res, 404, 'Staff not found');
      }

      // Log staff update
      logger.info(`Staff updated: ${id}`, {
        userId: req.user?.userId,
        action: 'STAFF_UPDATE',
        staffId: id,
        fields: Object.keys(updateData),
      });

      return this.sendSuccess(
        res,
        staff,
        200,
        'Staff updated successfully'
      );
    } catch (error) {
      logger.error(`Error updating staff: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STAFF_UPDATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error updating staff',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Soft delete a staff (Admin only)
   * @route DELETE /api/v1/staff/:id
   */
  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      // Delete staff (soft delete)
      const success = await Staff.delete(id);

      if (!success) {
        return this.sendError(res, 404, 'Staff not found');
      }

      // Log staff deletion
      logger.info(`Staff deleted: ${id}`, {
        userId: req.user?.userId,
        action: 'STAFF_DELETE',
        staffId: id,
      });

      return this.sendSuccess(res, null, 200, 'Staff deleted successfully');
    } catch (error) {
      logger.error(`Error deleting staff: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STAFF_DELETE_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error deleting staff',
        { error: (error as Error).message }
      );
    }
  }
} 