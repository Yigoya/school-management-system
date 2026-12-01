import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Student } from './student.model';
import { Exam, ExamType } from './exam.model';
import { Grade } from './grade.model';

const prisma = new PrismaClient();

// ExamResult filters interface
export interface ExamResultFilter {
  examId?: string;
  studentId?: string;
  page?: number;
  limit?: number;
}

// ExamResult create interface
export interface ExamResultCreate {
  examId: string;
  studentId: string;
  marks: number; // 0-100
}

// ExamResult response interface
export interface ExamResultResponse {
  id: string;
  examId: string;
  studentId: string;
  studentName?: string;
  marks: number;
  grade?: string; // Calculated grade based on marks
  examType?: ExamType;
  examDate?: Date;
  courseName?: any; // Multilingual
  courseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Internal helper for grade calculation
interface GradeResult {
  grade: string;
  qualityPoints: number;
}

export class ExamResult {
  /**
   * Calculate grade from marks
   * This is a utility function that duplicates logic from Grade model
   * @param marks Marks (0-100)
   * @param level Education level
   * @returns Calculated grade
   */
  private static calculateGradeFromMarks(marks: number, level: string): GradeResult {
    // Adapted from Grade model logic
    if (marks >= 90) return { grade: 'A+', qualityPoints: 4.0 };
    if (marks >= 85) return { grade: 'A', qualityPoints: 4.0 };
    if (marks >= 80) return { grade: 'A-', qualityPoints: 3.7 };
    if (marks >= 75) return { grade: 'B+', qualityPoints: 3.3 };
    if (marks >= 70) return { grade: 'B', qualityPoints: 3.0 };
    if (marks >= 65) return { grade: 'B-', qualityPoints: 2.7 };
    if (marks >= 60) return { grade: 'C+', qualityPoints: 2.3 };
    if (marks >= 55) return { grade: 'C', qualityPoints: 2.0 };
    if (marks >= 50) return { grade: 'C-', qualityPoints: 1.7 };
    if (marks >= 45) return { grade: 'D+', qualityPoints: 1.3 };
    if (marks >= 40) return { grade: 'D', qualityPoints: 1.0 };
    return { grade: 'F', qualityPoints: 0.0 };
  }

  /**
   * Create or update an exam result
   * @param resultData ExamResult data for creation
   * @returns Created exam result data
   */
  static async createOrUpdate(resultData: ExamResultCreate): Promise<ExamResultResponse> {
    try {
      // Validate marks range (0-100)
      if (resultData.marks < 0 || resultData.marks > 100) {
        throw new Error('Marks must be between 0 and 100');
      }

      // Check if student exists
      const student = await Student.findById(resultData.studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      // Check if exam exists
      const exam = await Exam.findById(resultData.examId);
      if (!exam) {
        throw new Error('Exam not found');
      }

      // Start transaction for atomicity
      return await prisma.$transaction(async (tx) => {
        // Check if result already exists
        const existingResult = await tx.examResult.findUnique({
          where: {
            examId_studentId: {
              examId: resultData.examId,
              studentId: resultData.studentId,
            },
          },
        });

        let resultId = uuidv4();
        let actionType = 'CREATE';
        
        // Create or update the result
        const result = existingResult 
          ? await tx.examResult.update({
              where: { id: existingResult.id },
              data: { marks: resultData.marks },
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
                exam: {
                  include: {
                    course: true,
                  },
                },
              },
            })
          : await tx.examResult.create({
              data: {
                id: resultId,
                examId: resultData.examId,
                studentId: resultData.studentId,
                marks: resultData.marks,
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
                exam: {
                  include: {
                    course: true,
                  },
                },
              },
            });
        
        if (existingResult) {
          resultId = existingResult.id;
          actionType = 'UPDATE';
        }

        // Get course ID from the exam
        const courseId = result.exam.courseId;

        // Check if grade exists for this student and course
        const existingGrade = await tx.grade.findUnique({
          where: {
            studentId_courseId: {
              studentId: resultData.studentId,
              courseId,
            },
          },
        });

        // Calculate the grade letter based on marks
        const gradeObj = ExamResult.calculateGradeFromMarks(resultData.marks, exam.course.level);

        // Create or update the grade
        if (existingGrade) {
          // Update existing grade
          await tx.grade.update({
            where: { id: existingGrade.id },
            data: {
              marks: resultData.marks,
              grade: gradeObj.grade,
            },
          });
        } else {
          // Create new grade
          await tx.grade.create({
            data: {
              id: uuidv4(),
              studentId: resultData.studentId,
              courseId,
              marks: resultData.marks,
              grade: gradeObj.grade,
              teacherId: exam.course.teacherId, // Get teacher ID from the course
            },
          });
        }

        // Log exam result creation/update
        logger.info(`Exam result ${actionType.toLowerCase()}d: ${resultId}`, {
          action: `EXAM_RESULT_${actionType}`,
          resultId,
          examId: resultData.examId,
          studentId: resultData.studentId,
          marks: resultData.marks,
          courseId,
        });

        // Format response
        const nameObject = result.exam.course.name as any;
        
        return {
          id: result.id,
          examId: result.examId,
          studentId: result.studentId,
          studentName: result.student?.user?.profile 
            ? `${result.student.user.profile.firstName} ${result.student.user.profile.lastName}`
            : undefined,
          marks: result.marks,
          grade: gradeObj.grade,
          examType: result.exam.type,
          examDate: result.exam.date,
          courseName: nameObject,
          courseId: result.exam.courseId,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
        };
      });
    } catch (error) {
      logger.error(`Error creating/updating exam result: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find exam result by ID
   * @param id ExamResult ID
   * @returns ExamResult data
   */
  static async findById(id: string): Promise<ExamResultResponse | null> {
    try {
      // Find exam result by ID
      const result = await prisma.examResult.findUnique({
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
          exam: {
            include: {
              course: true,
            },
          },
        },
      });

      if (!result) {
        return null;
      }

      // Calculate grade
      const gradeObj = ExamResult.calculateGradeFromMarks(
        result.marks, 
        result.exam.course.level
      );

      // Format response
      const nameObject = result.exam.course.name as any;
      
      return {
        id: result.id,
        examId: result.examId,
        studentId: result.studentId,
        studentName: result.student?.user?.profile 
          ? `${result.student.user.profile.firstName} ${result.student.user.profile.lastName}`
          : undefined,
        marks: result.marks,
        grade: gradeObj.grade,
        examType: result.exam.type,
        examDate: result.exam.date,
        courseName: nameObject,
        courseId: result.exam.courseId,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding exam result by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find exam results for a specific student
   * @param studentId Student ID
   * @param filter Additional filters
   * @returns Exam results with pagination
   */
  static async findByStudent(
    studentId: string,
    filter: Omit<ExamResultFilter, 'studentId'> = {}
  ): Promise<{
    results: ExamResultResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const { examId, page = 1, limit = 20 } = filter;

      // Build where clause
      const where: any = {
        studentId,
        ...(examId && { examId }),
      };

      // Get total count
      const total = await prisma.examResult.count({ where });

      // Fetch results with pagination
      const resultsData = await prisma.examResult.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [
          { updatedAt: 'desc' }
        ],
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
          exam: {
            include: {
              course: true,
            },
          },
        },
      });

      // Map results to response format
      const results = resultsData.map((result) => {
        const gradeObj = ExamResult.calculateGradeFromMarks(
          result.marks, 
          result.exam.course.level
        );
        
        const nameObject = result.exam.course.name as any;
        
        return {
          id: result.id,
          examId: result.examId,
          studentId: result.studentId,
          studentName: result.student?.user?.profile 
            ? `${result.student.user.profile.firstName} ${result.student.user.profile.lastName}`
            : undefined,
          marks: result.marks,
          grade: gradeObj.grade,
          examType: result.exam.type,
          examDate: result.exam.date,
          courseName: nameObject,
          courseId: result.exam.courseId,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
        };
      });

      return {
        results,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding exam results for student: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find exam results for a specific exam
   * @param examId Exam ID
   * @param filter Additional filters
   * @returns Exam results with pagination
   */
  static async findByExam(
    examId: string,
    filter: Omit<ExamResultFilter, 'examId'> = {}
  ): Promise<{
    results: ExamResultResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const { studentId, page = 1, limit = 20 } = filter;

      // Build where clause
      const where: any = {
        examId,
        ...(studentId && { studentId }),
      };

      // Get total count
      const total = await prisma.examResult.count({ where });

      // Fetch results with pagination
      const resultsData = await prisma.examResult.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [
          { marks: 'desc' },
          { updatedAt: 'desc' }
        ],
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
          exam: {
            include: {
              course: true,
            },
          },
        },
      });

      // Get exam details for level information
      const exam = await prisma.exam.findUnique({
        where: { id: examId },
        include: {
          course: true,
        },
      });

      if (!exam) {
        throw new Error('Exam not found');
      }

      // Map results to response format
      const results = resultsData.map((result) => {
        const gradeObj = ExamResult.calculateGradeFromMarks(
          result.marks, 
          exam.course.level
        );
        
        const nameObject = result.exam.course.name as any;
        
        return {
          id: result.id,
          examId: result.examId,
          studentId: result.studentId,
          studentName: result.student?.user?.profile 
            ? `${result.student.user.profile.firstName} ${result.student.user.profile.lastName}`
            : undefined,
          marks: result.marks,
          grade: gradeObj.grade,
          examType: result.exam.type,
          examDate: result.exam.date,
          courseName: nameObject,
          courseId: result.exam.courseId,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
        };
      });

      return {
        results,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding exam results for exam: ${(error as Error).message}`);
      throw error;
    }
  }
} 