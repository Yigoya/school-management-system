import { Request, Response } from 'express';
import { Admin } from '../models/admin.model';
import { Settings } from '../models/settings.model';
import { logger } from '../utils/logger';
import { logAdminActivity, logSettingsChange } from '../utils/admin-logger';
import { validateAdminCreate, validateAdminUpdate, validateSettings } from '../validations/admin.validations';

export class AdminController {
  /**
   * Create a new admin
   * @route POST /api/v1/admin/admins
   */
  static async createAdmin(req: Request, res: Response) {
    try {
      // Validate request body
      const { error, value } = validateAdminCreate(req.body);
      if (error) {
        logAdminActivity(req, 'CREATE_ADMIN', 'failure', error.details[0].message);
        return res.status(400).json({
          status: 'error',
          error: error.details[0].message,
        });
      }

      // Create admin
      const admin = await Admin.create(value);

      // Log action
      logAdminActivity(req, 'CREATE_ADMIN', 'success', { adminId: admin.id, userId: admin.userId });

      return res.status(201).json({
        status: 'success',
        data: {
          adminId: admin.id,
          userId: admin.userId,
        },
      });
    } catch (error) {
      logger.error(`Error creating admin: ${(error as Error).message}`);
      logAdminActivity(req, 'CREATE_ADMIN', 'failure', (error as Error).message);
      
      // Handle specific errors
      if ((error as Error).message.includes('User not found')) {
        return res.status(404).json({
          status: 'error',
          error: 'User not found',
        });
      }
      
      if ((error as Error).message.includes('User must have ADMIN role')) {
        return res.status(400).json({
          status: 'error',
          error: 'User must have ADMIN role',
        });
      }
      
      if ((error as Error).message.includes('Admin already exists')) {
        return res.status(409).json({
          status: 'error',
          error: 'Admin already exists for this user',
        });
      }

      return res.status(500).json({
        status: 'error',
        error: 'Failed to create admin',
      });
    }
  }

  /**
   * Get admin by ID
   * @route GET /api/v1/admin/admins/:id
   */
  static async getAdmin(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Get admin
      const admin = await Admin.findById(id);
      if (!admin) {
        logAdminActivity(req, 'GET_ADMIN', 'failure', `Admin with ID ${id} not found`);
        return res.status(404).json({
          status: 'error',
          error: 'Admin not found',
        });
      }

      // Log action
      logAdminActivity(req, 'GET_ADMIN', 'success', { adminId: id });

      return res.status(200).json({
        status: 'success',
        data: admin,
      });
    } catch (error) {
      logger.error(`Error getting admin: ${(error as Error).message}`);
      logAdminActivity(req, 'GET_ADMIN', 'failure', (error as Error).message);
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch admin',
      });
    }
  }

  /**
   * Get all admins
   * @route GET /api/v1/admin/admins
   */
  static async getAdmins(req: Request, res: Response) {
    try {
      // Parse pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 100);
      const offset = (page - 1) * limit;

      // Get admins with pagination
      const { admins, total } = await Admin.findAll(offset, limit);

      // Calculate total pages
      const totalPages = Math.ceil(total / limit);

      // Log action
      logAdminActivity(req, 'GET_ADMINS', 'success', { page, limit, total });

      return res.status(200).json({
        status: 'success',
        data: {
          admins,
          total,
          page,
          limit,
          totalPages,
        },
      });
    } catch (error) {
      logger.error(`Error fetching admins: ${(error as Error).message}`);
      logAdminActivity(req, 'GET_ADMINS', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch admins',
      });
    }
  }

  /**
   * Update admin
   * @route PUT /api/v1/admin/admins/:id
   */
  static async updateAdmin(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Validate request body
      const { error, value } = validateAdminUpdate(req.body);
      if (error) {
        logAdminActivity(req, 'UPDATE_ADMIN', 'failure', error.details[0].message);
        return res.status(400).json({
          status: 'error',
          error: error.details[0].message,
        });
      }

      // Check if admin exists and get original data for logging
      const existingAdmin = await Admin.findById(id);
      if (!existingAdmin) {
        logAdminActivity(req, 'UPDATE_ADMIN', 'failure', `Admin with ID ${id} not found`);
        return res.status(404).json({
          status: 'error',
          error: 'Admin not found',
        });
      }

      // Update admin
      const admin = await Admin.update(id, value);

      // Log action with before/after values for audit
      logAdminActivity(req, 'UPDATE_ADMIN', 'success', { 
        adminId: id, 
        before: {
          permissions: existingAdmin.permissions,
          isSuperAdmin: existingAdmin.isSuperAdmin,
        },
        after: {
          permissions: admin?.permissions,
          isSuperAdmin: admin?.isSuperAdmin,
        }
      });

      return res.status(200).json({
        status: 'success',
        data: admin,
      });
    } catch (error) {
      logger.error(`Error updating admin: ${(error as Error).message}`);
      logAdminActivity(req, 'UPDATE_ADMIN', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to update admin',
      });
    }
  }

  /**
   * Delete admin
   * @route DELETE /api/v1/admin/admins/:id
   */
  static async deleteAdmin(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if admin exists
      const existingAdmin = await Admin.findById(id);
      if (!existingAdmin) {
        logAdminActivity(req, 'DELETE_ADMIN', 'failure', `Admin with ID ${id} not found`);
        return res.status(404).json({
          status: 'error',
          error: 'Admin not found',
        });
      }

      // Delete admin
      await Admin.delete(id);

      // Log action
      logAdminActivity(req, 'DELETE_ADMIN', 'success', { 
        adminId: id,
        userId: existingAdmin.userId 
      });

      return res.status(200).json({
        status: 'success',
        message: 'Admin deleted successfully',
      });
    } catch (error) {
      logger.error(`Error deleting admin: ${(error as Error).message}`);
      logAdminActivity(req, 'DELETE_ADMIN', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to delete admin',
      });
    }
  }

  /**
   * Update system settings
   * @route POST /api/v1/admin/settings
   */
  static async updateSettings(req: Request, res: Response) {
    try {
      // Validate request body
      const { error, value } = validateSettings(req.body);
      if (error) {
        logAdminActivity(req, 'UPDATE_SETTINGS', 'failure', error.details[0].message);
        return res.status(400).json({
          status: 'error',
          error: error.details[0].message,
        });
      }

      // Get existing settings if any (for audit log)
      const existingSettings = await Settings.findByKey(value.key);

      // Update or create settings
      const settings = await Settings.upsert(value.key, value.value);

      // Log settings change with before/after values
      logSettingsChange(req, value.key, existingSettings?.value, value.value);

      return res.status(200).json({
        status: 'success',
        message: 'Settings updated successfully',
        data: settings,
      });
    } catch (error) {
      logger.error(`Error updating settings: ${(error as Error).message}`);
      logAdminActivity(req, 'UPDATE_SETTINGS', 'failure', (error as Error).message);
      
      if ((error as Error).message.includes('Invalid settings key format')) {
        return res.status(400).json({
          status: 'error',
          error: 'Invalid settings key format. Use alphanumeric characters and underscores only.',
        });
      }

      return res.status(500).json({
        status: 'error',
        error: 'Failed to update settings',
      });
    }
  }

  /**
   * Get all settings
   * @route GET /api/v1/admin/settings
   */
  static async getSettings(req: Request, res: Response) {
    try {
      // Get all settings
      const settings = await Settings.findAll();

      // Log action
      logAdminActivity(req, 'GET_SETTINGS', 'success', { count: settings.length });

      return res.status(200).json({
        status: 'success',
        data: {
          settings,
        },
      });
    } catch (error) {
      logger.error(`Error fetching settings: ${(error as Error).message}`);
      logAdminActivity(req, 'GET_SETTINGS', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch settings',
      });
    }
  }

  /**
   * Get settings by key
   * @route GET /api/v1/admin/settings/:key
   */
  static async getSettingsByKey(req: Request, res: Response) {
    try {
      const { key } = req.params;

      // Get settings by key
      const settings = await Settings.findByKey(key);

      if (!settings) {
        logAdminActivity(req, 'GET_SETTINGS_BY_KEY', 'failure', `Settings with key ${key} not found`);
        return res.status(404).json({
          status: 'error',
          error: 'Settings not found',
        });
      }

      // Log action
      logAdminActivity(req, 'GET_SETTINGS_BY_KEY', 'success', { key });

      return res.status(200).json({
        status: 'success',
        data: settings,
      });
    } catch (error) {
      logger.error(`Error fetching settings by key: ${(error as Error).message}`);
      logAdminActivity(req, 'GET_SETTINGS_BY_KEY', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to fetch settings',
      });
    }
  }

  /**
   * Initialize default system settings
   * @route POST /api/v1/admin/settings/initialize
   */
  static async initializeDefaultSettings(req: Request, res: Response) {
    try {
      // Define default settings
      const defaultSettings = [
        {
          key: 'academic_calendar',
          value: {
            academicYear: {
              current: new Date().getFullYear(),
              startDate: `${new Date().getFullYear()}-09-01`,
              endDate: `${new Date().getFullYear() + 1}-06-30`,
              semesters: [
                {
                  name: 'Fall',
                  startDate: `${new Date().getFullYear()}-09-01`,
                  endDate: `${new Date().getFullYear()}-12-20`,
                },
                {
                  name: 'Spring',
                  startDate: `${new Date().getFullYear() + 1}-01-10`,
                  endDate: `${new Date().getFullYear() + 1}-06-30`,
                },
              ],
            },
          },
        },
        {
          key: 'grading_scale',
          value: {
            scale: {
              'A+': { min: 97, max: 100 },
              'A': { min: 93, max: 96 },
              'A-': { min: 90, max: 92 },
              'B+': { min: 87, max: 89 },
              'B': { min: 83, max: 86 },
              'B-': { min: 80, max: 82 },
              'C+': { min: 77, max: 79 },
              'C': { min: 73, max: 76 },
              'C-': { min: 70, max: 72 },
              'D+': { min: 67, max: 69 },
              'D': { min: 63, max: 66 },
              'D-': { min: 60, max: 62 },
              'F': { min: 0, max: 59 },
            },
            gpa: {
              'A+': 4.0,
              'A': 4.0,
              'A-': 3.7,
              'B+': 3.3,
              'B': 3.0,
              'B-': 2.7,
              'C+': 2.3,
              'C': 2.0,
              'C-': 1.7,
              'D+': 1.3,
              'D': 1.0,
              'D-': 0.7,
              'F': 0.0,
            },
          },
        },
        {
          key: 'system_settings',
          value: {
            inactiveTimeoutMinutes: 30,
            maxLoginAttempts: 5,
            passwordPolicy: {
              minLength: 8,
              requireUppercase: true,
              requireLowercase: true,
              requireNumbers: true,
              requireSpecialChars: true,
              expiryDays: 90,
            },
            auditLogRetentionDays: 365,
          },
        },
      ];

      // Initialize each default setting
      for (const setting of defaultSettings) {
        await Settings.upsert(setting.key, setting.value);
        logSettingsChange(req, setting.key, null, setting.value);
      }

      // Log action
      logAdminActivity(req, 'INITIALIZE_DEFAULT_SETTINGS', 'success', { 
        settingCount: defaultSettings.length
      });

      return res.status(200).json({
        status: 'success',
        message: 'Default settings initialized successfully',
      });
    } catch (error) {
      logger.error(`Error initializing default settings: ${(error as Error).message}`);
      logAdminActivity(req, 'INITIALIZE_DEFAULT_SETTINGS', 'failure', (error as Error).message);
      
      return res.status(500).json({
        status: 'error',
        error: 'Failed to initialize default settings',
      });
    }
  }
} 