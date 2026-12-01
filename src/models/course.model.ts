import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Teacher } from './teacher.model';

const prisma = new PrismaClient();

// Course level enum
export enum CourseLevel {
  GRADE_1 = '1',
  GRADE_2 = '2',
  GRADE_3 = '3',
  GRADE_4 = '4',
  GRADE_5 = '5',
  GRADE_6 = '6',
  GRADE_7 = '7',
  GRADE_8 = '8',
  GRADE_9 = '9',
  GRADE_10 = '10',
  GRADE_11 = '11',
  GRADE_12 = '12',
  COLLEGE = 'COLLEGE'
}

// Language enum
export enum CourseLanguage {
  AMHARIC = 'AMHARIC',
  ENGLISH = 'ENGLISH',
  AFAN_OROMO = 'AFAN_OROMO'
}

// Multilingual name interface
export interface MultilingualName {
  AMHARIC?: string;
  ENGLISH?: string;
  AFAN_OROMO?: string;
}

// Course creation interface
export interface CourseCreate {
  code: string;
  name: MultilingualName;
  level: CourseLevel;
  department: string;
  description?: string;
  credits: number;
  duration: string;
  language: CourseLanguage;
  teacherId: string;
  programId: string;
}

// Course response interface
export interface CourseResponse {
  id: string;
  code: string;
  name: MultilingualName;
  level: CourseLevel;
  department: string;
  description?: string;
  credits: number;
  duration: string;
  language: CourseLanguage;
  teacherId: string;
  programId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Course filter options
export interface CourseFilter {
  level?: CourseLevel;
  department?: string;
  language?: CourseLanguage;
  search?: string;
  teacherId?: string;
  page?: number;
  limit?: number;
}

// Create a custom transaction type for type safety
type PrismaTransaction = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export class Course {
  /**
   * Create a new course
   * @param courseData Course data for creation
   * @returns Created course data
   */
  static async create(courseData: CourseCreate): Promise<CourseResponse> {
    try {
      // Check if course code is unique
      const existingCourse = await prisma.course.findFirst({
        where: {
          code: courseData.code,
          deletedAt: null,
        },
      });

      if (existingCourse) {
        throw new Error('Course code already in use');
      }

      // Check if teacher exists
      const teacher = await Teacher.findById(courseData.teacherId);
      if (!teacher) {
        throw new Error('Teacher not found');
      }

      // Check if program exists
      const program = await prisma.program.findUnique({
        where: { id: courseData.programId },
      });

      if (!program) {
        throw new Error('Program not found');
      }

      // Validate multilingual name - at least one language must be provided
      const nameObj = courseData.name;
      if (!nameObj.AMHARIC && !nameObj.ENGLISH && !nameObj.AFAN_OROMO) {
        throw new Error('Course name must be provided in at least one language');
      }

      // Generate UUID
      const courseId = uuidv4();

      // Create course
      const course = await prisma.course.create({
        data: {
          id: courseId,
          code: courseData.code,
          name: nameObj as any, // Cast to any for Prisma JSON support
          level: courseData.level,
          department: courseData.department,
          description: courseData.description,
          credits: courseData.credits,
          duration: courseData.duration,
          language: courseData.language,
          teacherId: courseData.teacherId,
          programId: courseData.programId,
        },
      });

      // Log course creation
      logger.info(`Course created: ${courseId}`, {
        action: 'COURSE_CREATE',
        courseId,
        courseCode: courseData.code,
        level: courseData.level,
        language: courseData.language,
      });

      // Parse JSON back to object
      const nameObject = course.name as any;

      // Return course data
      return {
        id: course.id,
        code: course.code,
        name: nameObject,
        level: course.level as CourseLevel,
        department: course.department,
        description: course.description || undefined,
        credits: course.credits as number,
        duration: course.duration,
        language: course.language as CourseLanguage,
        teacherId: course.teacherId,
        programId: course.programId,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
      };
    } catch (error) {
      logger.error(`Error creating course: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find course by ID
   * @param id Course ID
   * @param includeDeleted Whether to include soft-deleted courses
   * @returns Course data
   */
  static async findById(
    id: string,
    includeDeleted = false
  ): Promise<CourseResponse | null> {
    try {
      // Find course by ID
      const course = await prisma.course.findFirst({
        where: {
          id,
          ...(includeDeleted ? {} : { deletedAt: null }),
        },
      });

      if (!course) {
        return null;
      }

      // Parse JSON name back to object
      const nameObject = course.name as any;

      // Return course data
      return {
        id: course.id,
        code: course.code,
        name: nameObject,
        level: course.level as CourseLevel,
        department: course.department,
        description: course.description || undefined,
        credits: course.credits as number,
        duration: course.duration,
        language: course.language as CourseLanguage,
        teacherId: course.teacherId,
        programId: course.programId,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding course by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find courses with filtering and pagination
   * @param filter Filter criteria
   * @returns Filtered course list with pagination metadata
   */
  static async findAll(filter: CourseFilter): Promise<{
    courses: CourseResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        level,
        department,
        language,
        search,
        teacherId,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        deletedAt: null,
        ...(level && { level }),
        ...(department && { department }),
        ...(language && { language }),
        ...(teacherId && { teacherId }),
      };

      // Add search filter if provided
      if (search) {
        where.OR = [
          { code: { contains: search, mode: 'insensitive' } },
          { name: { path: '$.ENGLISH', string_contains: search } },
          { name: { path: '$.AMHARIC', string_contains: search } },
          { name: { path: '$.AFAN_OROMO', string_contains: search } },
        ];
      }

      // Get total count for pagination
      const total = await prisma.course.count({ where });

      // Fetch courses with pagination
      const coursesData = await prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Map courses to response format
      const courses = coursesData.map((course: {
        id: string;
        code: string;
        name: any;
        level: string;
        department: string;
        description: string | null;
        credits: number;
        duration: string;
        language: string;
        teacherId: string;
        programId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
      }) => {
        const nameObject = course.name as any;
        return {
          id: course.id,
          code: course.code,
          name: nameObject,
          level: course.level as CourseLevel,
          department: course.department,
          description: course.description || undefined,
          credits: course.credits as number,
          duration: course.duration,
          language: course.language as CourseLanguage,
          teacherId: course.teacherId,
          programId: course.programId,
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        };
      });

      return {
        courses,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding courses: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update course information
   * @param id Course ID
   * @param updateData Data to update
   * @returns Updated course data
   */
  static async update(
    id: string,
    updateData: Partial<CourseCreate>
  ): Promise<CourseResponse | null> {
    try {
      // Find existing course
      const existingCourse = await prisma.course.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

      if (!existingCourse) {
        return null;
      }

      // Check course code uniqueness if updating
      if (updateData.code && updateData.code !== existingCourse.code) {
        const existingCode = await prisma.course.findFirst({
          where: {
            code: updateData.code,
            id: { not: id },
            deletedAt: null,
          },
        });

        if (existingCode) {
          throw new Error('Course code already in use');
        }
      }

      // Check if teacher exists if updating
      if (updateData.teacherId) {
        const teacher = await Teacher.findById(updateData.teacherId);
        if (!teacher) {
          throw new Error('Teacher not found');
        }
      }

      // Check if program exists if updating
      if (updateData.programId) {
        const program = await prisma.program.findUnique({
          where: { id: updateData.programId },
        });

        if (!program) {
          throw new Error('Program not found');
        }
      }

      // Validate multilingual name if updating - at least one language must be provided
      let nameObj: any = undefined;
      if (updateData.name) {
        nameObj = updateData.name;
        if (!nameObj.AMHARIC && !nameObj.ENGLISH && !nameObj.AFAN_OROMO) {
          throw new Error('Course name must be provided in at least one language');
        }
      }

      // Prepare update data
      const updateFields: any = { ...updateData };

      // Handle name JSON conversion if provided
      if (nameObj) {
        updateFields.name = nameObj;
      }

      // Log changes for audit
      const changes: Record<string, { from: any; to: any }> = {};
      Object.keys(updateData).forEach((key) => {
        const typedKey = key as keyof typeof updateData;
        if (
          key in existingCourse && 
          updateData[typedKey] !== (existingCourse as any)[key]
        ) {
          changes[key] = {
            from: (existingCourse as any)[key],
            to: updateData[typedKey],
          };
        }
      });

      // Update course
      const updated = await prisma.course.update({
        where: { id },
        data: updateFields,
      });

      // Log course update
      logger.info(`Course updated: ${id}`, {
        action: 'COURSE_UPDATE',
        courseId: id,
        changes: JSON.stringify(changes),
      });

      // Parse JSON name back to object
      const nameObject = updated.name as any;

      // Return updated course data
      return {
        id: updated.id,
        code: updated.code,
        name: nameObject,
        level: updated.level as CourseLevel,
        department: updated.department,
        description: updated.description || undefined,
        credits: updated.credits as number,
        duration: updated.duration,
        language: updated.language as CourseLanguage,
        teacherId: updated.teacherId,
        programId: updated.programId,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    } catch (error) {
      logger.error(`Error updating course: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Soft delete a course
   * @param id Course ID
   * @returns True if deleted, false if not found
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Find existing course
      const existingCourse = await prisma.course.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

      if (!existingCourse) {
        return false;
      }

      // Soft delete by setting deletedAt timestamp
      await prisma.course.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });

      // Log course deletion
      logger.info(`Course deleted: ${id}`, {
        action: 'COURSE_DELETE',
        courseId: id,
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting course: ${(error as Error).message}`);
      throw error;
    }
  }
} 