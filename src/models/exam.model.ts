import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Course } from './course.model';
import { Teacher } from './teacher.model';

const prisma = new PrismaClient();

// Export ExamType enum for use in other files
export enum ExamType {
  WRITTEN = 'WRITTEN',
  PRACTICAL = 'PRACTICAL',
  ORAL = 'ORAL'
}

// Exam filters interface
export interface ExamFilter {
  courseId?: string;
  startDate?: Date;
  endDate?: Date;
  type?: ExamType;
  page?: number;
  limit?: number;
}

// Exam create interface
export interface ExamCreate {
  courseId: string;
  type: ExamType;
  date: Date;
  time: string; // Format: "10:00-12:00"
  location: string;
  invigilatorId: string;
}

// Exam response interface
export interface ExamResponse {
  id: string;
  courseId: string;
  courseName?: any; // Multilingual
  type: ExamType;
  date: Date;
  time: string;
  location: string;
  invigilatorId: string;
  invigilatorName?: string;
  createdAt: Date;
  updatedAt: Date;
  course?: any; // For internal use
}

export class Exam {
  /**
   * Create a new exam
   * @param examData Exam data for creation
   * @returns Created exam data
   */
  static async create(examData: ExamCreate): Promise<ExamResponse> {
    try {
      // Check if course exists
      const course = await Course.findById(examData.courseId);
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if invigilator (teacher) exists
      const invigilator = await Teacher.findById(examData.invigilatorId);
      if (!invigilator) {
        throw new Error('Invigilator (teacher) not found');
      }

      // Generate UUID
      const examId = uuidv4();

      // Create exam
      const exam = await prisma.exam.create({
        data: {
          id: examId,
          courseId: examData.courseId,
          type: examData.type,
          date: examData.date,
          time: examData.time,
          location: examData.location,
          invigilatorId: examData.invigilatorId,
        },
        include: {
          course: true,
          invigilator: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      // Log exam creation
      logger.info(`Exam created: ${examId}`, {
        action: 'EXAM_CREATE',
        examId,
        courseId: examData.courseId,
        type: examData.type,
        date: examData.date,
      });

      // Format response with additional info
      const nameObject = exam.course.name as any;
      
      return {
        id: exam.id,
        courseId: exam.courseId,
        courseName: nameObject,
        type: exam.type,
        date: exam.date,
        time: exam.time,
        location: exam.location,
        invigilatorId: exam.invigilatorId,
        invigilatorName: exam.invigilator?.user?.profile 
          ? `${exam.invigilator.user.profile.firstName} ${exam.invigilator.user.profile.lastName}`
          : undefined,
        createdAt: exam.createdAt,
        updatedAt: exam.updatedAt,
        course: exam.course,
      };
    } catch (error) {
      logger.error(`Error creating exam: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find exam by ID
   * @param id Exam ID
   * @returns Exam data
   */
  static async findById(id: string): Promise<ExamResponse | null> {
    try {
      // Find exam by ID
      const exam = await prisma.exam.findUnique({
        where: { id },
        include: {
          course: true,
          invigilator: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      if (!exam) {
        return null;
      }

      // Format response with additional info
      const nameObject = exam.course.name as any;
      
      return {
        id: exam.id,
        courseId: exam.courseId,
        courseName: nameObject,
        type: exam.type,
        date: exam.date,
        time: exam.time,
        location: exam.location,
        invigilatorId: exam.invigilatorId,
        invigilatorName: exam.invigilator?.user?.profile 
          ? `${exam.invigilator.user.profile.firstName} ${exam.invigilator.user.profile.lastName}`
          : undefined,
        createdAt: exam.createdAt,
        updatedAt: exam.updatedAt,
        course: exam.course,
      };
    } catch (error) {
      logger.error(`Error finding exam by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all exams with filtering and pagination
   * @param filter Exam filters
   * @returns Filtered exams with pagination metadata
   */
  static async findAll(filter: ExamFilter): Promise<{
    exams: ExamResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        courseId,
        startDate,
        endDate,
        type,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        ...(courseId && { courseId }),
        ...(type && { type }),
      };

      // Handle date range filtering
      if (startDate || endDate) {
        where.date = {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate }),
        };
      }

      // Get total count for pagination
      const total = await prisma.exam.count({ where });

      // Fetch exams with pagination
      const examsData = await prisma.exam.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          date: 'asc',
        },
        include: {
          course: true,
          invigilator: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      // Map exams to response format
      const exams = examsData.map((exam) => {
        const nameObject = exam.course.name as any;
        
        return {
          id: exam.id,
          courseId: exam.courseId,
          courseName: nameObject,
          type: exam.type,
          date: exam.date,
          time: exam.time,
          location: exam.location,
          invigilatorId: exam.invigilatorId,
          invigilatorName: exam.invigilator?.user?.profile 
            ? `${exam.invigilator.user.profile.firstName} ${exam.invigilator.user.profile.lastName}`
            : undefined,
          createdAt: exam.createdAt,
          updatedAt: exam.updatedAt,
          course: exam.course,
        };
      });

      return {
        exams,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding exams: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update exam details
   * @param id Exam ID
   * @param data Updated exam data
   * @returns Updated exam data
   */
  static async update(
    id: string, 
    data: Partial<Omit<ExamCreate, 'courseId'>>
  ): Promise<ExamResponse | null> {
    try {
      // Find exam
      const existingExam = await prisma.exam.findUnique({
        where: { id },
      });

      if (!existingExam) {
        return null;
      }

      // If invigilatorId is provided, check if teacher exists
      if (data.invigilatorId) {
        const invigilator = await Teacher.findById(data.invigilatorId);
        if (!invigilator) {
          throw new Error('Invigilator (teacher) not found');
        }
      }

      // Update exam
      const updatedExam = await prisma.exam.update({
        where: { id },
        data,
        include: {
          course: true,
          invigilator: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      // Log exam update
      logger.info(`Exam updated: ${id}`, {
        action: 'EXAM_UPDATE',
        examId: id,
        ...data,
      });

      // Format response
      const nameObject = updatedExam.course.name as any;
      
      return {
        id: updatedExam.id,
        courseId: updatedExam.courseId,
        courseName: nameObject,
        type: updatedExam.type,
        date: updatedExam.date,
        time: updatedExam.time,
        location: updatedExam.location,
        invigilatorId: updatedExam.invigilatorId,
        invigilatorName: updatedExam.invigilator?.user?.profile 
          ? `${updatedExam.invigilator.user.profile.firstName} ${updatedExam.invigilator.user.profile.lastName}`
          : undefined,
        createdAt: updatedExam.createdAt,
        updatedAt: updatedExam.updatedAt,
        course: updatedExam.course,
      };
    } catch (error) {
      logger.error(`Error updating exam: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete an exam
   * @param id Exam ID
   * @returns Boolean indicating success
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Check if exam exists
      const existingExam = await prisma.exam.findUnique({
        where: { id },
      });

      if (!existingExam) {
        return false;
      }

      // Delete associated exam results first (if any)
      await prisma.examResult.deleteMany({
        where: { examId: id },
      });

      // Delete the exam
      await prisma.exam.delete({
        where: { id },
      });

      // Log exam deletion
      logger.info(`Exam deleted: ${id}`, {
        action: 'EXAM_DELETE',
        examId: id,
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting exam: ${(error as Error).message}`);
      throw error;
    }
  }
} 