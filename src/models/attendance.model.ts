import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Student } from './student.model';
import { Course } from './course.model';
import { Teacher } from './teacher.model';

const prisma = new PrismaClient();

// Export AttendanceStatus enum for use in other files
export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE'
}

// Attendance filters interface
export interface AttendanceFilter {
  studentId?: string;
  courseId?: string;
  teacherId?: string;
  date?: Date;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

// Single attendance create interface
export interface AttendanceCreate {
  studentId: string;
  courseId: string;
  teacherId: string;
  date: Date;
  status: AttendanceStatus;
  remarks?: string;
}

// Bulk attendance create interface
export interface BulkAttendanceCreate {
  courseId: string;
  teacherId: string;
  date: Date;
  entries: {
    studentId: string;
    status: AttendanceStatus;
    remarks?: string;
  }[];
}

// Attendance response interface
export interface AttendanceResponse {
  id: string;
  studentId: string;
  studentName?: string;
  courseId: string;
  courseName?: any; // Multilingual
  teacherId: string;
  teacherName?: string;
  date: Date;
  status: AttendanceStatus;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Attendance {
  /**
   * Create a new attendance entry
   * @param attendanceData Attendance data for creation
   * @returns Created attendance data
   */
  static async create(attendanceData: AttendanceCreate): Promise<AttendanceResponse> {
    try {
      // Check if student exists
      const student = await Student.findById(attendanceData.studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      // Check if course exists
      const course = await Course.findById(attendanceData.courseId);
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if teacher exists
      const teacher = await Teacher.findById(attendanceData.teacherId);
      if (!teacher) {
        throw new Error('Teacher not found');
      }
      
      // Check if attendance for this student, course and date already exists
      const existingAttendance = await prisma.attendance.findUnique({
        where: {
          studentId_courseId_date: {
            studentId: attendanceData.studentId,
            courseId: attendanceData.courseId,
            date: attendanceData.date
          }
        }
      });
      
      if (existingAttendance) {
        throw new Error('Attendance already exists for this student, course and date');
      }

      // Generate UUID
      const attendanceId = uuidv4();

      // Create attendance
      const attendance = await prisma.attendance.create({
        data: {
          id: attendanceId,
          studentId: attendanceData.studentId,
          courseId: attendanceData.courseId,
          teacherId: attendanceData.teacherId,
          date: attendanceData.date,
          status: attendanceData.status,
          remarks: attendanceData.remarks,
        },
      });

      // Log attendance creation
      logger.info(`Attendance created: ${attendanceId}`, {
        action: 'ATTENDANCE_CREATE',
        attendanceId,
        studentId: attendanceData.studentId,
        courseId: attendanceData.courseId,
        teacherId: attendanceData.teacherId,
        date: attendanceData.date,
        status: attendanceData.status,
      });

      // Return attendance data
      return {
        id: attendance.id,
        studentId: attendance.studentId,
        courseId: attendance.courseId,
        teacherId: attendance.teacherId,
        date: attendance.date,
        status: attendance.status,
        remarks: attendance.remarks || undefined,
        createdAt: attendance.createdAt,
        updatedAt: attendance.updatedAt,
      };
    } catch (error) {
      logger.error(`Error creating attendance: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Create multiple attendance entries in bulk
   * @param bulkData Bulk attendance data
   * @returns Object with success count
   */
  static async createBulk(bulkData: BulkAttendanceCreate): Promise<{ count: number }> {
    try {
      // Check if course exists
      const course = await Course.findById(bulkData.courseId);
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if teacher exists
      const teacher = await Teacher.findById(bulkData.teacherId);
      if (!teacher) {
        throw new Error('Teacher not found');
      }

      // Prepare data for bulk insert
      const attendanceData = bulkData.entries.map(entry => {
        return {
          id: uuidv4(),
          studentId: entry.studentId,
          courseId: bulkData.courseId,
          teacherId: bulkData.teacherId,
          date: bulkData.date,
          status: entry.status,
          remarks: entry.remarks,
        };
      });

      // Use transaction to ensure atomicity
      const result = await prisma.$transaction(async (tx) => {
        // Check if all students exist
        const studentIds = [...new Set(bulkData.entries.map(entry => entry.studentId))];
        
        const students = await tx.student.findMany({
          where: {
            id: { in: studentIds }
          },
          select: { id: true }
        });
        
        if (students.length !== studentIds.length) {
          throw new Error('One or more students not found');
        }
        
        // Check for existing entries
        const existingAttendances = await tx.attendance.findMany({
          where: {
            AND: [
              { courseId: bulkData.courseId },
              { date: bulkData.date },
              { 
                studentId: {
                  in: studentIds
                }
              }
            ]
          },
          select: { studentId: true }
        });
        
        if (existingAttendances.length > 0) {
          const existingStudentIds = existingAttendances.map(a => a.studentId);
          throw new Error(`Attendance already exists for students: ${existingStudentIds.join(', ')}`);
        }
        
        // Create all attendance records
        const createdAttendances = await tx.attendance.createMany({
          data: attendanceData,
        });
        
        return createdAttendances.count;
      });

      // Log bulk attendance creation
      logger.info(`Bulk attendance created: ${result} records`, {
        action: 'ATTENDANCE_BULK_CREATE',
        count: result,
        courseId: bulkData.courseId,
        teacherId: bulkData.teacherId,
        date: bulkData.date,
      });

      return { count: result };
    } catch (error) {
      logger.error(`Error creating bulk attendance: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find attendance by ID
   * @param id Attendance ID
   * @returns Attendance data
   */
  static async findById(id: string): Promise<AttendanceResponse | null> {
    try {
      // Find attendance by ID
      const attendance = await prisma.attendance.findUnique({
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

      if (!attendance) {
        return null;
      }

      // Format response with additional info
      const nameObject = attendance.course.name as any;
      
      return {
        id: attendance.id,
        studentId: attendance.studentId,
        studentName: attendance.student?.user?.profile 
          ? `${attendance.student.user.profile.firstName} ${attendance.student.user.profile.lastName}`
          : undefined,
        courseId: attendance.courseId,
        courseName: nameObject,
        teacherId: attendance.teacherId,
        teacherName: attendance.teacher?.user?.profile 
          ? `${attendance.teacher.user.profile.firstName} ${attendance.teacher.user.profile.lastName}`
          : undefined,
        date: attendance.date,
        status: attendance.status,
        remarks: attendance.remarks || undefined,
        createdAt: attendance.createdAt,
        updatedAt: attendance.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding attendance by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all attendances with filtering and pagination
   * @param filter Attendance filters
   * @returns Filtered attendances with pagination metadata
   */
  static async findAll(filter: AttendanceFilter): Promise<{
    attendances: AttendanceResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        studentId,
        courseId,
        teacherId,
        date,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        ...(studentId && { studentId }),
        ...(courseId && { courseId }),
        ...(teacherId && { teacherId }),
        ...(date && { date }),
      };

      // Handle date range filtering
      if (startDate || endDate) {
        where.date = {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate }),
        };
      }

      // Get total count for pagination
      const total = await prisma.attendance.count({ where });

      // Fetch attendances with pagination
      const attendancesData = await prisma.attendance.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [
          { date: 'desc' },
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

      // Map attendances to response format
      const attendances = attendancesData.map((item) => {
        const nameObject = item.course.name as any;
        
        return {
          id: item.id,
          studentId: item.studentId,
          studentName: item.student?.user?.profile 
            ? `${item.student.user.profile.firstName} ${item.student.user.profile.lastName}`
            : undefined,
          courseId: item.courseId,
          courseName: nameObject,
          teacherId: item.teacherId,
          teacherName: item.teacher?.user?.profile 
            ? `${item.teacher.user.profile.firstName} ${item.teacher.user.profile.lastName}`
            : undefined,
          date: item.date,
          status: item.status,
          remarks: item.remarks || undefined,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        };
      });

      return {
        attendances,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding attendances: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update an attendance record
   * @param id Attendance ID
   * @param data Updated attendance data
   * @returns Updated attendance data
   */
  static async update(
    id: string, 
    data: { status?: AttendanceStatus; remarks?: string }
  ): Promise<AttendanceResponse | null> {
    try {
      // Find attendance
      const existingAttendance = await prisma.attendance.findUnique({
        where: { id },
      });

      if (!existingAttendance) {
        return null;
      }

      // Update attendance
      const updatedAttendance = await prisma.attendance.update({
        where: { id },
        data,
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

      // Log attendance update
      logger.info(`Attendance updated: ${id}`, {
        action: 'ATTENDANCE_UPDATE',
        attendanceId: id,
        ...data,
      });

      // Format response
      const nameObject = updatedAttendance.course.name as any;
      
      return {
        id: updatedAttendance.id,
        studentId: updatedAttendance.studentId,
        studentName: updatedAttendance.student?.user?.profile 
          ? `${updatedAttendance.student.user.profile.firstName} ${updatedAttendance.student.user.profile.lastName}`
          : undefined,
        courseId: updatedAttendance.courseId,
        courseName: nameObject,
        teacherId: updatedAttendance.teacherId,
        teacherName: updatedAttendance.teacher?.user?.profile 
          ? `${updatedAttendance.teacher.user.profile.firstName} ${updatedAttendance.teacher.user.profile.lastName}`
          : undefined,
        date: updatedAttendance.date,
        status: updatedAttendance.status,
        remarks: updatedAttendance.remarks || undefined,
        createdAt: updatedAttendance.createdAt,
        updatedAt: updatedAttendance.updatedAt,
      };
    } catch (error) {
      logger.error(`Error updating attendance: ${(error as Error).message}`);
      throw error;
    }
  }
} 