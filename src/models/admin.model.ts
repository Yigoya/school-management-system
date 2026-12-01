import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export interface AdminPermissions {
  modules: string[];
  actions: string[];
}

export interface AdminCreate {
  userId: string;
  isSuperAdmin: boolean;
  permissions: AdminPermissions;
}

export interface AdminUpdate {
  isSuperAdmin?: boolean;
  permissions?: AdminPermissions;
}

export interface AdminResponse {
  id: string;
  userId: string;
  isSuperAdmin: boolean;
  permissions: AdminPermissions;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    email: string;
    profile?: {
      firstName: string;
      lastName: string;
    };
  };
}

export class Admin {
  /**
   * Create a new admin
   * @param data Admin data
   * @returns Created admin
   */
  static async create(data: AdminCreate): Promise<AdminResponse> {
    try {
      // Check if user exists and has ADMIN role
      const user = await prisma.user.findUnique({
        where: { id: data.userId },
        include: { profile: true }
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (user.role !== 'ADMIN') {
        throw new Error('User must have ADMIN role');
      }

      // Check if admin already exists for this user
      const existingAdmin = await prisma.admin.findUnique({
        where: { userId: data.userId }
      });

      if (existingAdmin) {
        throw new Error('Admin already exists for this user');
      }

      // Create admin
      const admin = await prisma.admin.create({
        data: {
          id: uuidv4(),
          userId: data.userId,
          isSuperAdmin: data.isSuperAdmin,
          permissions: data.permissions,
        },
        include: {
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });

      // Log admin creation
      logger.info(`Admin created: ${admin.id}`, {
        action: 'ADMIN_CREATE',
        adminId: admin.id,
        userId: data.userId,
        isSuperAdmin: data.isSuperAdmin
      });

      return admin;
    } catch (error) {
      logger.error(`Error creating admin: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find admin by ID
   * @param id Admin ID
   * @returns Admin data or null if not found
   */
  static async findById(id: string): Promise<AdminResponse | null> {
    try {
      const admin = await prisma.admin.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });

      return admin;
    } catch (error) {
      logger.error(`Error finding admin by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find admin by user ID
   * @param userId User ID
   * @returns Admin data or null if not found
   */
  static async findByUserId(userId: string): Promise<AdminResponse | null> {
    try {
      const admin = await prisma.admin.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });

      return admin;
    } catch (error) {
      logger.error(`Error finding admin by user ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all admins with pagination
   * @param page Page number (default: 1)
   * @param limit Records per page (default: 10)
   * @returns List of admins with pagination metadata
   */
  static async findAll(page = 1, limit = 10): Promise<{
    admins: AdminResponse[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Count total admins
      const total = await prisma.admin.count();

      // Get paginated admins
      const admins = await prisma.admin.findMany({
        skip,
        take: limit,
        include: {
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return {
        admins,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1
      };
    } catch (error) {
      logger.error(`Error finding admins: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update admin
   * @param id Admin ID
   * @param data Update data
   * @returns Updated admin or null if not found
   */
  static async update(id: string, data: AdminUpdate): Promise<AdminResponse | null> {
    try {
      // Check if admin exists
      const existingAdmin = await prisma.admin.findUnique({
        where: { id }
      });

      if (!existingAdmin) {
        return null;
      }

      // Update admin
      const admin = await prisma.admin.update({
        where: { id },
        data: {
          isSuperAdmin: data.isSuperAdmin !== undefined ? data.isSuperAdmin : existingAdmin.isSuperAdmin,
          permissions: data.permissions !== undefined ? data.permissions : existingAdmin.permissions,
          updatedAt: new Date()
        },
        include: {
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });

      // Log admin update
      logger.info(`Admin updated: ${admin.id}`, {
        action: 'ADMIN_UPDATE',
        adminId: admin.id,
        isSuperAdmin: data.isSuperAdmin,
        updatedPermissions: !!data.permissions
      });

      return admin;
    } catch (error) {
      logger.error(`Error updating admin: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete admin
   * @param id Admin ID
   * @returns Whether deletion was successful
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Check if admin exists
      const existingAdmin = await prisma.admin.findUnique({
        where: { id }
      });

      if (!existingAdmin) {
        return false;
      }

      // Delete admin
      await prisma.admin.delete({
        where: { id }
      });

      // Log admin deletion
      logger.info(`Admin deleted: ${id}`, {
        action: 'ADMIN_DELETE',
        adminId: id
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting admin: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Check if user is super admin
   * @param userId User ID
   * @returns Whether user is super admin
   */
  static async isSuperAdmin(userId: string): Promise<boolean> {
    try {
      const admin = await prisma.admin.findUnique({
        where: { userId }
      });

      return admin?.isSuperAdmin || false;
    } catch (error) {
      logger.error(`Error checking super admin status: ${(error as Error).message}`);
      return false;
    }
  }
} 