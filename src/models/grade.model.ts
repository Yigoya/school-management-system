import { ApprovalStatus, PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Student } from './student.model';
import { Course } from './course.model';
import { Teacher } from './teacher.model';

const prisma = new PrismaClient();

// Grade filters interface
export interface GradeFilter {
  studentId?: string;
  courseId?: string;
  teacherId?: string;
  page?: number;
  limit?: number;
}

// Grade create interface
export interface GradeCreate {
  studentId: string;
  courseId: string;
  teacherId: string;
  marks: number;
}

// Grade response interface
export interface GradeResponse {
  id: string;
  studentId: string;
  studentName?: string;
  courseId: string;
  courseName?: any; // Multilingual
  marks: number;
  grade: string;
  teacherId: string;
  teacherName?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Calculate grade based on marks and level
function calculateGrade(marks: number, level?: string): string {
  // For grades 1-8 (elementary and middle school)
  if (level && ['1', '2', '3', '4', '5', '6', '7', '8'].includes(level)) {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B';
    if (marks >= 60) return 'C';
    if (marks >= 50) return 'D';
    return 'F';
  }
  
  // For grades 9-12 (high school)
  if (level && ['9', '10', '11', '12'].includes(level)) {
    if (marks >= 90) return 'A';
    if (marks >= 80) return 'B';
    if (marks >= 70) return 'C';
    if (marks >= 60) return 'D';
    return 'F';
  }
  
  // For college level (default)
  if (marks >= 95) return 'A+';
  if (marks >= 90) return 'A';
  if (marks >= 85) return 'A-';
  if (marks >= 80) return 'B+';
  if (marks >= 75) return 'B';
  if (marks >= 70) return 'B-';
  if (marks >= 65) return 'C+';
  if (marks >= 60) return 'C';
  if (marks >= 55) return 'C-';
  if (marks >= 50) return 'D';
  return 'F';
}

export class Grade {
  /**
   * Create a new grade entry
   * @param gradeData Grade data for creation
   * @returns Created grade data
   */
  static async create(gradeData: GradeCreate): Promise<GradeResponse> {
    try {
      // Validation checks
      if (gradeData.marks < 0 || gradeData.marks > 100) {
        throw new Error('Marks must be between 0 and 100');
      }

      // Check if student exists
      const student = await Student.findById(gradeData.studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      // Check if course exists
      const course = await Course.findById(gradeData.courseId);
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if teacher exists
      const teacher = await Teacher.findById(gradeData.teacherId);
      if (!teacher) {
        throw new Error('Teacher not found');
      }
      
      // Check if grade for this student and course already exists
      const existingGrade = await prisma.grade.findUnique({
        where: {
          studentId_courseId: {
            studentId: gradeData.studentId,
            courseId: gradeData.courseId
          }
        }
      });
      
      if (existingGrade) {
        throw new Error('Grade already exists for this student and course');
      }

      // Calculate letter grade based on marks and course level
      const letterGrade = calculateGrade(gradeData.marks, course.level);

      // Generate UUID
      const gradeId = uuidv4();

      // Create grade
      const grade = await prisma.grade.create({
        data: {
          id: gradeId,
          studentId: gradeData.studentId,
          courseId: gradeData.courseId,
          teacherId: gradeData.teacherId,
          marks: gradeData.marks,
          grade: letterGrade,
        },
      });

      // Log grade creation
      logger.info(`Grade created: ${gradeId}`, {
        action: 'GRADE_CREATE',
        gradeId,
        studentId: gradeData.studentId,
        courseId: gradeData.courseId,
        teacherId: gradeData.teacherId,
        marks: gradeData.marks,
        grade: letterGrade,
      });

      // Return grade data
      return {
        id: grade.id,
        studentId: grade.studentId,
        courseId: grade.courseId,
        marks: grade.marks,
        grade: grade.grade,
        teacherId: grade.teacherId,
        createdAt: grade.createdAt,
        updatedAt: grade.updatedAt,
      };
    } catch (error) {
      logger.error(`Error creating grade: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find grade by ID
   * @param id Grade ID
   * @returns Grade data
   */
  static async findById(id: string): Promise<GradeResponse | null> {
    try {
      // Find grade by ID
      const grade = await prisma.grade.findUnique({
        where: { id },
        include: {
          student: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
          course: true,
          teacher: {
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

      if (!grade) {
        return null;
      }

      // Format response with additional info
      const nameObject = grade.course.name as any;
      
      return {
        id: grade.id,
        studentId: grade.studentId,
        studentName: grade.student?.user?.profile 
          ? `${grade.student.user.profile.firstName} ${grade.student.user.profile.lastName}`
          : undefined,
        courseId: grade.courseId,
        courseName: nameObject,
        marks: grade.marks,
        grade: grade.grade,
        teacherId: grade.teacherId,
        teacherName: grade.teacher?.user?.profile 
          ? `${grade.teacher.user.profile.firstName} ${grade.teacher.user.profile.lastName}`
          : undefined,
        createdAt: grade.createdAt,
        updatedAt: grade.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding grade by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all grades with filtering and pagination
   * @param filter Grade filters
   * @returns Filtered grades with pagination metadata
   */
  static async findAll(filter: GradeFilter): Promise<{
    grades: GradeResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        studentId,
        courseId,
        teacherId,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        ...(studentId && { studentId }),
        ...(courseId && { courseId }),
        ...(teacherId && { teacherId }),
      };

      // Get total count for pagination
      const total = await prisma.grade.count({ where });

      // Fetch grades with pagination
      const gradesData = await prisma.grade.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          updatedAt: 'desc',
        },
        include: {
          student: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
          course: true,
          teacher: {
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

      // Map grades to response format
      const grades = gradesData.map((gradeItem) => {
        const nameObject = gradeItem.course.name as any;
        
        return {
          id: gradeItem.id,
          studentId: gradeItem.studentId,
          studentName: gradeItem.student?.user?.profile 
            ? `${gradeItem.student.user.profile.firstName} ${gradeItem.student.user.profile.lastName}`
            : undefined,
          courseId: gradeItem.courseId,
          courseName: nameObject,
          marks: gradeItem.marks,
          grade: gradeItem.grade,
          teacherId: gradeItem.teacherId,
          teacherName: gradeItem.teacher?.user?.profile 
            ? `${gradeItem.teacher.user.profile.firstName} ${gradeItem.teacher.user.profile.lastName}`
            : undefined,
          createdAt: gradeItem.createdAt,
          updatedAt: gradeItem.updatedAt,
        };
      });

      return {
        grades,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding grades: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update grade marks (via pending approval system)
   * This method is used by the PendingApproval model to update the grade after approval
   * @param id Grade ID
   * @param marks New marks
   * @returns Updated grade data
   */
  static async updateMarks(id: string, marks: number): Promise<GradeResponse | null> {
    try {
      // Find grade
      const existingGrade = await prisma.grade.findUnique({
        where: { id },
        include: { course: true },
      });

      if (!existingGrade) {
        return null;
      }

      // Validate marks
      if (marks < 0 || marks > 100) {
        throw new Error('Marks must be between 0 and 100');
      }

      // Calculate new letter grade
      const letterGrade = calculateGrade(marks, existingGrade.course.level);

      // Update grade
      const updatedGrade = await prisma.grade.update({
        where: { id },
        data: {
          marks,
          grade: letterGrade,
        },
        include: {
          student: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
          course: true,
          teacher: {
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

      // Log grade update
      logger.info(`Grade updated: ${id}`, {
        action: 'GRADE_UPDATE',
        gradeId: id,
        oldMarks: existingGrade.marks,
        newMarks: marks,
        oldGrade: existingGrade.grade,
        newGrade: letterGrade,
      });

      // Format response
      const nameObject = updatedGrade.course.name as any;
      
      return {
        id: updatedGrade.id,
        studentId: updatedGrade.studentId,
        studentName: updatedGrade.student?.user?.profile 
          ? `${updatedGrade.student.user.profile.firstName} ${updatedGrade.student.user.profile.lastName}`
          : undefined,
        courseId: updatedGrade.courseId,
        courseName: nameObject,
        marks: updatedGrade.marks,
        grade: updatedGrade.grade,
        teacherId: updatedGrade.teacherId,
        teacherName: updatedGrade.teacher?.user?.profile 
          ? `${updatedGrade.teacher.user.profile.firstName} ${updatedGrade.teacher.user.profile.lastName}`
          : undefined,
        createdAt: updatedGrade.createdAt,
        updatedAt: updatedGrade.updatedAt,
      };
    } catch (error) {
      logger.error(`Error updating grade: ${(error as Error).message}`);
      throw error;
    }
  }
} 