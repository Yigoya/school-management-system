import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Student } from './student.model';
import { Grade } from './grade.model';
import { Attendance } from './attendance.model';
import { ExamResult } from './exam_result.model';
import { ReportService } from '../services/report.service';

const prisma = new PrismaClient();

// Report type enum
export enum ReportType {
  STUDENT_PROGRESS = 'STUDENT_PROGRESS',
  ATTENDANCE = 'ATTENDANCE',
  GRADES = 'GRADES',
  INMATE = 'INMATE'
}

// Report language enum
export enum ReportLanguage {
  ENGLISH = 'ENGLISH',
  AMHARIC = 'AMHARIC',
  AFAN_OROMO = 'AFAN_OROMO'
}

// Report status enum
export enum ReportStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

// Report filters interface
export interface ReportFilter {
  type?: ReportType;
  status?: ReportStatus;
  language?: ReportLanguage;
  startDate?: Date;
  endDate?: Date;
  generatedBy?: string;
  page?: number;
  limit?: number;
}

// Report create interface
export interface ReportCreate {
  type: ReportType;
  language: ReportLanguage;
  parameters: Record<string, any>; // Dynamic parameters based on report type
  generatedBy: string; // User ID of the person generating the report
}

// Report response interface
export interface ReportResponse {
  id: string;
  type: ReportType;
  language: ReportLanguage;
  parameters: Record<string, any>;
  status: ReportStatus;
  url?: string;
  generatedBy: string;
  generatedByName?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export class Report {
  /**
   * Create a new report
   * @param reportData Report data for creation
   * @returns Created report data
   */
  static async create(reportData: ReportCreate): Promise<ReportResponse> {
    try {
      // Generate UUID
      const reportId = uuidv4();

      // Validate parameters based on report type
      this.validateParameters(reportData.type, reportData.parameters);

      // Create report entry (initially with PENDING status)
      const report = await prisma.report.create({
        data: {
          id: reportId,
          type: reportData.type,
          language: reportData.language,
          parameters: reportData.parameters,
          status: ReportStatus.PENDING,
          generatedBy: reportData.generatedBy,
        },
        include: {
          generator: {
            include: {
              profile: true,
            },
          },
        },
      });

      // Log report creation
      logger.info(`Report creation initiated: ${reportId}`, {
        action: 'REPORT_CREATE',
        reportId,
        type: reportData.type,
        language: reportData.language,
      });

      // Format response with additional info
      const response: ReportResponse = {
        id: report.id,
        type: report.type,
        language: report.language,
        parameters: report.parameters,
        status: report.status,
        url: report.url || undefined,
        generatedBy: report.generatedBy,
        generatedByName: report.generator?.profile 
          ? `${report.generator.profile.firstName} ${report.generator.profile.lastName}`
          : undefined,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
        completedAt: report.completedAt || undefined,
      };

      // Start asynchronous report generation
      this.generateReportAsync(reportId, reportData).catch(error => {
        logger.error(`Error generating report: ${(error as Error).message}`, {
          reportId,
          type: reportData.type,
        });
      });

      return response;
    } catch (error) {
      logger.error(`Error creating report: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find report by ID
   * @param id Report ID
   * @returns Report data
   */
  static async findById(id: string): Promise<ReportResponse | null> {
    try {
      // Find report by ID
      const report = await prisma.report.findUnique({
        where: { id },
        include: {
          generator: {
            include: {
              profile: true,
            },
          },
        },
      });

      if (!report) {
        return null;
      }

      // Format response with additional info
      return {
        id: report.id,
        type: report.type,
        language: report.language,
        parameters: report.parameters,
        status: report.status,
        url: report.url || undefined,
        generatedBy: report.generatedBy,
        generatedByName: report.generator?.profile 
          ? `${report.generator.profile.firstName} ${report.generator.profile.lastName}`
          : undefined,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
        completedAt: report.completedAt || undefined,
      };
    } catch (error) {
      logger.error(`Error finding report by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all reports with filtering and pagination
   * @param filter Report filters
   * @returns Filtered reports with pagination metadata
   */
  static async findAll(filter: ReportFilter): Promise<{
    reports: ReportResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        type,
        status,
        language,
        startDate,
        endDate,
        generatedBy,
        page = 1,
        limit = 10
      } = filter;

      // Build where clause based on filters
      const where: any = {};
      
      if (type) where.type = type;
      if (status) where.status = status;
      if (language) where.language = language;
      if (generatedBy) where.generatedBy = generatedBy;
      
      // Date range filter
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = startDate;
        if (endDate) where.createdAt.lte = endDate;
      }

      // Count total records
      const total = await prisma.report.count({ where });

      // Get paginated records
      const reports = await prisma.report.findMany({
        where,
        include: {
          generator: {
            include: {
              profile: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      // Format response
      const formattedReports = reports.map(report => ({
        id: report.id,
        type: report.type,
        language: report.language,
        parameters: report.parameters,
        status: report.status,
        url: report.url || undefined,
        generatedBy: report.generatedBy,
        generatedByName: report.generator?.profile 
          ? `${report.generator.profile.firstName} ${report.generator.profile.lastName}`
          : undefined,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
        completedAt: report.completedAt || undefined,
      }));

      return {
        reports: formattedReports,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding reports: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete a report
   * @param id Report ID
   * @returns Whether deletion was successful
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Find report first
      const report = await prisma.report.findUnique({
        where: { id },
      });

      if (!report) {
        return false;
      }

      // Delete the report
      await prisma.report.delete({
        where: { id },
      });

      // Log report deletion
      logger.info(`Report deleted: ${id}`, {
        action: 'REPORT_DELETE',
        reportId: id,
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting report: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Validates report parameters based on type
   * @param type Report type
   * @param parameters Report parameters
   */
  private static validateParameters(type: ReportType, parameters: Record<string, any>): void {
    switch (type) {
      case ReportType.STUDENT_PROGRESS:
        if (!parameters.studentId) {
          throw new Error('Student ID is required for student progress reports');
        }
        break;
      case ReportType.ATTENDANCE:
        if (!parameters.startDate || !parameters.endDate) {
          throw new Error('Start and end dates are required for attendance reports');
        }
        break;
      case ReportType.GRADES:
        if (!parameters.courseId && !parameters.studentId) {
          throw new Error('Either course ID or student ID is required for grade reports');
        }
        break;
      case ReportType.INMATE:
        if (!parameters.inmateId) {
          throw new Error('Inmate ID is required for inmate reports');
        }
        break;
      default:
        throw new Error(`Unknown report type: ${type}`);
    }
  }

  /**
   * Generate report asynchronously
   * @param reportId Report ID
   * @param reportData Report data
   */
  private static async generateReportAsync(reportId: string, reportData: ReportCreate): Promise<void> {
    try {
      // Get the report data based on parameters and type
      const reportContent = await this.fetchReportData(reportData.type, reportData.parameters);
      
      // Generate report file (PDF, Excel, etc.) and get the URL
      const reportUrl = await this.generateReportFile(
        reportId, 
        reportData.type, 
        reportData.language, 
        reportContent
      );

      // Update report status to completed
      await prisma.report.update({
        where: { id: reportId },
        data: {
          status: ReportStatus.COMPLETED,
          url: reportUrl,
          completedAt: new Date(),
        },
      });

      logger.info(`Report generated successfully: ${reportId}`, {
        action: 'REPORT_COMPLETE',
        reportId,
        type: reportData.type,
      });
    } catch (error) {
      // Update report status to failed
      await prisma.report.update({
        where: { id: reportId },
        data: {
          status: ReportStatus.FAILED,
          completedAt: new Date(),
        },
      });

      logger.error(`Report generation failed: ${reportId}`, {
        action: 'REPORT_FAILED',
        reportId,
        type: reportData.type,
        error: (error as Error).message,
      });

      throw error;
    }
  }

  /**
   * Fetch data for report generation
   * @param type Report type
   * @param parameters Report parameters
   * @returns Report data
   */
  private static async fetchReportData(type: ReportType, parameters: Record<string, any>): Promise<any> {
    switch (type) {
      case ReportType.STUDENT_PROGRESS:
        return this.fetchStudentProgressData(parameters.studentId, parameters);
      case ReportType.ATTENDANCE:
        return this.fetchAttendanceData(parameters);
      case ReportType.GRADES:
        return this.fetchGradesData(parameters);
      case ReportType.INMATE:
        return this.fetchInmateData(parameters.inmateId, parameters);
      default:
        throw new Error(`Unknown report type: ${type}`);
    }
  }

  /**
   * Fetch student progress data
   * @param studentId Student ID
   * @param parameters Additional parameters
   * @returns Student progress data
   */
  private static async fetchStudentProgressData(studentId: string, parameters: Record<string, any>): Promise<any> {
    // Get student information
    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    // Get attendance data
    const attendanceData = await Attendance.findByStudent(studentId, {
      startDate: parameters.startDate,
      endDate: parameters.endDate,
    });

    // Get grades data
    const gradesData = await Grade.findByStudent(studentId);

    // Get exam results
    const examResults = await ExamResult.findByStudent(studentId);

    // Calculate statistics
    const totalCourses = gradesData.grades.length;
    const attendanceRate = this.calculateAttendanceRate(attendanceData.attendance);
    const averageGrade = this.calculateAverageGrade(gradesData.grades);
    
    return {
      student,
      attendanceRate,
      totalCourses,
      averageGrade,
      attendance: attendanceData.attendance,
      grades: gradesData.grades,
      examResults: examResults.results,
    };
  }

  /**
   * Fetch attendance data
   * @param parameters Report parameters
   * @returns Attendance data
   */
  private static async fetchAttendanceData(parameters: Record<string, any>): Promise<any> {
    const { courseId, startDate, endDate, studentId } = parameters;
    
    const filter: any = {
      startDate,
      endDate,
    };
    
    if (courseId) filter.courseId = courseId;
    
    // Get attendance data for course or student
    let attendance;
    if (studentId) {
      const studentAttendance = await Attendance.findByStudent(studentId, filter);
      attendance = studentAttendance.attendance;
    } else {
      const allAttendance = await Attendance.findAll(filter);
      attendance = allAttendance.attendance;
    }
    
    // Calculate statistics
    const totalSessions = attendance.length;
    const totalPresent = attendance.filter(a => a.status === 'PRESENT').length;
    const totalAbsent = attendance.filter(a => a.status === 'ABSENT').length;
    const totalLate = attendance.filter(a => a.status === 'LATE').length;
    
    const attendanceRate = totalSessions > 0 ? (totalPresent / totalSessions) * 100 : 0;
    
    // Group by course if no specific course provided
    let courseStats: any = {};
    if (!courseId) {
      courseStats = attendance.reduce((stats: any, record: any) => {
        const courseId = record.courseId;
        if (!stats[courseId]) {
          stats[courseId] = {
            courseName: record.courseName,
            totalSessions: 0,
            present: 0,
            absent: 0,
            late: 0,
          };
        }
        
        stats[courseId].totalSessions++;
        if (record.status === 'PRESENT') stats[courseId].present++;
        if (record.status === 'ABSENT') stats[courseId].absent++;
        if (record.status === 'LATE') stats[courseId].late++;
        
        return stats;
      }, {});
    }
    
    return {
      attendance,
      stats: {
        totalSessions,
        totalPresent,
        totalAbsent,
        totalLate,
        attendanceRate,
      },
      courseStats,
      startDate,
      endDate,
    };
  }

  /**
   * Fetch grades data
   * @param parameters Report parameters
   * @returns Grades data
   */
  private static async fetchGradesData(parameters: Record<string, any>): Promise<any> {
    const { courseId, studentId } = parameters;
    
    // Get grades data for course or student
    let grades;
    if (studentId) {
      const studentGrades = await Grade.findByStudent(studentId);
      grades = studentGrades.grades;
    } else if (courseId) {
      const courseGrades = await Grade.findByCourse(courseId);
      grades = courseGrades.grades;
    } else {
      // Get all grades with pagination
      const allGrades = await Grade.findAll({
        page: 1,
        limit: 1000, // Large limit for comprehensive report
      });
      grades = allGrades.grades;
    }
    
    // Calculate statistics
    const totalGrades = grades.length;
    const gradeDistribution = grades.reduce((dist: any, grade: any) => {
      const gradeLetter = grade.grade;
      if (!dist[gradeLetter]) {
        dist[gradeLetter] = 0;
      }
      dist[gradeLetter]++;
      return dist;
    }, {});
    
    const averageMark = grades.length > 0 
      ? grades.reduce((sum: number, grade: any) => sum + grade.marks, 0) / grades.length 
      : 0;
    
    // Group by course if student-specific and multiple courses
    let courseStats: any = {};
    if (studentId && !courseId) {
      courseStats = grades.reduce((stats: any, grade: any) => {
        const courseId = grade.courseId;
        if (!stats[courseId]) {
          stats[courseId] = {
            courseName: grade.courseName,
            mark: grade.marks,
            grade: grade.grade,
          };
        }
        return stats;
      }, {});
    }
    
    // Group by student if course-specific
    let studentStats: any = {};
    if (courseId && !studentId) {
      studentStats = grades.reduce((stats: any, grade: any) => {
        const studentId = grade.studentId;
        if (!stats[studentId]) {
          stats[studentId] = {
            studentName: grade.studentName,
            mark: grade.marks,
            grade: grade.grade,
          };
        }
        return stats;
      }, {});
    }
    
    return {
      grades,
      stats: {
        totalGrades,
        gradeDistribution,
        averageMark,
      },
      courseStats,
      studentStats,
    };
  }

  /**
   * Fetch inmate data
   * @param inmateId Inmate ID (same as student ID)
   * @param parameters Additional parameters
   * @returns Inmate report data
   */
  private static async fetchInmateData(inmateId: string, parameters: Record<string, any>): Promise<any> {
    // Get student/inmate information
    const student = await Student.findById(inmateId);
    if (!student) {
      throw new Error('Inmate/student not found');
    }

    // Get all data for comprehensive inmate report
    const attendanceData = await Attendance.findByStudent(inmateId);
    const gradesData = await Grade.findByStudent(inmateId);
    const examResults = await ExamResult.findByStudent(inmateId);

    // Calculate statistics
    const attendanceRate = this.calculateAttendanceRate(attendanceData.attendance);
    const averageGrade = this.calculateAverageGrade(gradesData.grades);
    
    // Get enrollment status and progress
    const enrolledCourses = gradesData.grades.length;
    const completedCourses = gradesData.grades.filter(g => g.status === 'COMPLETED').length;
    const progress = enrolledCourses > 0 ? (completedCourses / enrolledCourses) * 100 : 0;
    
    return {
      inmate: student,
      enrollmentStatus: {
        enrolledCourses,
        completedCourses,
        progress,
      },
      academicPerformance: {
        attendanceRate,
        averageGrade,
        examResults: examResults.results,
      },
      detailedRecords: {
        attendance: attendanceData.attendance,
        grades: gradesData.grades,
      },
    };
  }

  /**
   * Generate report file in requested format
   * @param reportId Report ID
   * @param type Report type
   * @param language Report language
   * @param data Report data
   * @returns URL to the generated report
   */
  private static async generateReportFile(
    reportId: string,
    type: ReportType,
    language: ReportLanguage,
    data: any
  ): Promise<string> {
    try {
      // Generate PDF report by default
      const reportUrl = await ReportService.generatePDFReport(
        reportId,
        type,
        language,
        data
      );
      
      logger.info(`Report file generated: ${reportUrl}`, {
        reportId,
        type,
      });
      
      return reportUrl;
    } catch (error) {
      logger.error(`Error generating report file: ${(error as Error).message}`, {
        reportId,
        type,
      });
      throw error;
    }
  }

  /**
   * Calculate attendance rate from attendance records
   * @param attendance Attendance records
   * @returns Attendance rate percentage
   */
  private static calculateAttendanceRate(attendance: any[]): number {
    if (attendance.length === 0) return 0;
    
    const presentCount = attendance.filter(a => a.status === 'PRESENT').length;
    return (presentCount / attendance.length) * 100;
  }

  /**
   * Calculate average grade from grade records
   * @param grades Grade records
   * @returns Average grade point
   */
  private static calculateAverageGrade(grades: any[]): number {
    if (grades.length === 0) return 0;
    
    // Map grade letters to quality points
    const qualityPoints: Record<string, number> = {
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
      'F': 0.0,
    };
    
    const totalPoints = grades.reduce((sum, grade) => {
      return sum + (qualityPoints[grade.grade] || 0);
    }, 0);
    
    return totalPoints / grades.length;
  }
} 