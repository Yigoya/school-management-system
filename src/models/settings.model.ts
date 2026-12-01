import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export interface SettingsCreate {
  key: string;
  value: any;
}

export interface SettingsUpdate {
  value: any;
}

export interface SettingsResponse {
  id: string;
  key: string;
  value: any;
  createdAt: Date;
  updatedAt: Date;
}

export class Settings {
  /**
   * Create or update settings
   * @param key Settings key
   * @param value Settings value
   * @returns Created or updated settings
   */
  static async upsert(key: string, value: any): Promise<SettingsResponse> {
    try {
      // Validate key format (alphanumeric with underscores)
      if (!/^[a-zA-Z0-9_]+$/.test(key)) {
        throw new Error('Invalid settings key format');
      }

      // Check if settings already exists
      const existingSettings = await prisma.settings.findUnique({
        where: { key }
      });

      let settings;
      if (existingSettings) {
        // Update existing settings
        settings = await prisma.settings.update({
          where: { key },
          data: {
            value,
            updatedAt: new Date()
          }
        });

        // Log settings update
        logger.info(`Settings updated: ${key}`, {
          action: 'SETTINGS_UPDATE',
          key,
          updatedAt: settings.updatedAt
        });
      } else {
        // Create new settings
        settings = await prisma.settings.create({
          data: {
            id: uuidv4(),
            key,
            value
          }
        });

        // Log settings creation
        logger.info(`Settings created: ${key}`, {
          action: 'SETTINGS_CREATE',
          key,
          settingsId: settings.id
        });
      }

      return settings;
    } catch (error) {
      logger.error(`Error upserting settings: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find settings by key
   * @param key Settings key
   * @returns Settings data or null if not found
   */
  static async findByKey(key: string): Promise<SettingsResponse | null> {
    try {
      const settings = await prisma.settings.findUnique({
        where: { key }
      });
      
      return settings;
    } catch (error) {
      logger.error(`Error finding settings by key: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all settings
   * @returns All settings
   */
  static async findAll(): Promise<SettingsResponse[]> {
    try {
      const settings = await prisma.settings.findMany({
        orderBy: { key: 'asc' }
      });
      
      return settings;
    } catch (error) {
      logger.error(`Error finding all settings: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete settings
   * @param key Settings key
   * @returns Whether deletion was successful
   */
  static async delete(key: string): Promise<boolean> {
    try {
      // Check if settings exists
      const existingSettings = await prisma.settings.findUnique({
        where: { key }
      });

      if (!existingSettings) {
        return false;
      }

      // Delete settings
      await prisma.settings.delete({
        where: { key }
      });

      // Log settings deletion
      logger.info(`Settings deleted: ${key}`, {
        action: 'SETTINGS_DELETE',
        key
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting settings: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Get default academic settings if not set
   * @returns Default academic settings
   */
  static getDefaultAcademicSettings(): any {
    return {
      academicYear: {
        current: new Date().getFullYear(),
        startDate: `${new Date().getFullYear()}-09-01`,
        endDate: `${new Date().getFullYear() + 1}-06-30`,
        semesters: [
          {
            name: 'Fall',
            startDate: `${new Date().getFullYear()}-09-01`,
            endDate: `${new Date().getFullYear()}-12-20`
          },
          {
            name: 'Spring',
            startDate: `${new Date().getFullYear() + 1}-01-10`,
            endDate: `${new Date().getFullYear() + 1}-06-30`
          }
        ]
      }
    };
  }

  /**
   * Get default grading scale if not set
   * @returns Default grading scale
   */
  static getDefaultGradingScale(): any {
    return {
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
        'F': { min: 0, max: 59 }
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
        'F': 0.0
      }
    };
  }

  /**
   * Initialize system settings with defaults if not present
   */
  static async initializeDefaults(): Promise<void> {
    try {
      // Initialize academic settings
      const academicSettings = await Settings.findByKey('academic_calendar');
      if (!academicSettings) {
        await Settings.upsert('academic_calendar', Settings.getDefaultAcademicSettings());
        logger.info('Initialized default academic calendar settings');
      }

      // Initialize grading scale
      const gradingScale = await Settings.findByKey('grading_scale');
      if (!gradingScale) {
        await Settings.upsert('grading_scale', Settings.getDefaultGradingScale());
        logger.info('Initialized default grading scale settings');
      }
    } catch (error) {
      logger.error(`Error initializing default settings: ${(error as Error).message}`);
    }
  }
} 