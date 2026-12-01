import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { logger } from '../utils/logger';
import { ReportType, ReportLanguage } from '../models/report.model';

const prisma = new PrismaClient();
const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);

/**
 * Service for generating and formatting reports
 */
export class ReportService {
  /**
   * Generate PDF report file
   * @param reportId - Report ID
   * @param type - Report type
   * @param language - Report language
   * @param data - Report data
   * @returns File URL
   */
  static async generatePDFReport(
    reportId: string,
    type: ReportType,
    language: ReportLanguage,
    data: any
  ): Promise<string> {
    try {
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.-]/g, '_');
      const filename = `${type.toLowerCase()}_${reportId}_${timestamp}.pdf`;
      
      // Ensure directory exists
      const dirPath = path.join(process.cwd(), 'uploads', 'reports', type.toLowerCase());
      await mkdir(dirPath, { recursive: true });
      
      // Generate report content based on type and language
      const reportContent = await this.formatReportContent(type, language, data);
      
      // In a real implementation, we would use a PDF generation library like PDFKit
      // For now, we'll create a simple JSON file as a placeholder
      const filePath = path.join(dirPath, filename);
      await writeFile(filePath, JSON.stringify(reportContent, null, 2));
      
      // Return relative URL to the file
      return `/uploads/reports/${type.toLowerCase()}/${filename}`;
    } catch (error) {
      logger.error(`Error generating PDF report: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Generate Excel report file
   * @param reportId - Report ID
   * @param type - Report type
   * @param language - Report language
   * @param data - Report data
   * @returns File URL
   */
  static async generateExcelReport(
    reportId: string,
    type: ReportType,
    language: ReportLanguage,
    data: any
  ): Promise<string> {
    try {
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.-]/g, '_');
      const filename = `${type.toLowerCase()}_${reportId}_${timestamp}.xlsx`;
      
      // Ensure directory exists
      const dirPath = path.join(process.cwd(), 'uploads', 'reports', type.toLowerCase());
      await mkdir(dirPath, { recursive: true });
      
      // In a real implementation, we would use an Excel generation library like exceljs
      // For now, we'll create a simple JSON file as a placeholder
      const filePath = path.join(dirPath, filename);
      await writeFile(filePath, JSON.stringify(data, null, 2));
      
      // Return relative URL to the file
      return `/uploads/reports/${type.toLowerCase()}/${filename}`;
    } catch (error) {
      logger.error(`Error generating Excel report: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Format report content based on type and language
   * @param type - Report type
   * @param language - Report language
   * @param data - Report data
   * @returns Formatted report content
   */
  private static async formatReportContent(
    type: ReportType,
    language: ReportLanguage,
    data: any
  ): Promise<any> {
    // Get appropriate heading translations
    const headings = await this.getTranslatedHeadings(language, type);
    
    // Format the content based on report type
    switch (type) {
      case ReportType.STUDENT_PROGRESS:
        return this.formatStudentProgressReport(data, headings);
      case ReportType.ATTENDANCE:
        return this.formatAttendanceReport(data, headings);
      case ReportType.GRADES:
        return this.formatGradesReport(data, headings);
      case ReportType.INMATE:
        return this.formatInmateReport(data, headings);
      default:
        throw new Error(`Unknown report type: ${type}`);
    }
  }
  
  /**
   * Get translated headings for report
   * @param language - Report language
   * @param type - Report type
   * @returns Translated headings
   */
  private static async getTranslatedHeadings(
    language: ReportLanguage,
    type: ReportType
  ): Promise<Record<string, string>> {
    // This would typically use i18n library to get translations
    // For simplicity, we'll hard-code some examples
    
    const headings: Record<string, Record<string, string>> = {
      [ReportLanguage.ENGLISH]: {
        title: `${type.replace('_', ' ')} Report`,
        date: 'Date',
        student: 'Student',
        course: 'Course',
        attendance: 'Attendance',
        grades: 'Grades',
        average: 'Average',
        total: 'Total',
      },
      [ReportLanguage.AMHARIC]: {
        title: `${type.replace('_', ' ')} ሪፖርት`,
        date: 'ቀን',
        student: 'ተማሪ',
        course: 'ኮርስ',
        attendance: 'የትምህርት ሰዓት መገኘት',
        grades: 'ውጤቶች',
        average: 'አማካይ',
        total: 'ጠቅላላ',
      },
      [ReportLanguage.AFAN_OROMO]: {
        title: `Gabaasa ${type.replace('_', ' ')}`,
        date: 'Guyyaa',
        student: 'Barataa',
        course: 'Koorsi',
        attendance: 'Dhiyeessa',
        grades: 'Qabxiiwwan',
        average: 'Giddugala',
        total: 'Waliigala',
      },
    };
    
    return headings[language] || headings[ReportLanguage.ENGLISH];
  }
  
  /**
   * Format student progress report
   * @param data - Report data
   * @param headings - Translated headings
   * @returns Formatted report
   */
  private static formatStudentProgressReport(
    data: any,
    headings: Record<string, string>
  ): any {
    return {
      title: headings.title,
      generatedDate: new Date().toISOString(),
      student: {
        name: `${data.student.firstName} ${data.student.lastName}`,
        id: data.student.id,
      },
      summary: {
        totalCourses: data.totalCourses,
        attendanceRate: `${data.attendanceRate.toFixed(2)}%`,
        averageGrade: data.averageGrade.toFixed(2),
      },
      details: {
        courses: data.grades.map((grade: any) => ({
          name: grade.courseName,
          grade: grade.grade,
          marks: grade.marks,
          status: grade.status,
        })),
        attendance: data.attendance.map((record: any) => ({
          date: record.date,
          courseName: record.courseName,
          status: record.status,
        })),
        examResults: data.examResults.map((result: any) => ({
          examName: result.examName,
          courseName: result.courseName,
          marks: result.marks,
          totalMarks: result.totalMarks,
          percentage: result.percentage,
          grade: result.grade,
        })),
      },
    };
  }
  
  /**
   * Format attendance report
   * @param data - Report data
   * @param headings - Translated headings
   * @returns Formatted report
   */
  private static formatAttendanceReport(
    data: any,
    headings: Record<string, string>
  ): any {
    return {
      title: headings.title,
      generatedDate: new Date().toISOString(),
      period: {
        startDate: data.startDate,
        endDate: data.endDate,
      },
      summary: {
        totalSessions: data.stats.totalSessions,
        totalPresent: data.stats.totalPresent,
        totalAbsent: data.stats.totalAbsent,
        totalLate: data.stats.totalLate,
        attendanceRate: `${data.stats.attendanceRate.toFixed(2)}%`,
      },
      courseStats: Object.keys(data.courseStats).map((courseId) => ({
        courseName: data.courseStats[courseId].courseName,
        totalSessions: data.courseStats[courseId].totalSessions,
        present: data.courseStats[courseId].present,
        absent: data.courseStats[courseId].absent,
        late: data.courseStats[courseId].late,
        attendanceRate: 
          `${((data.courseStats[courseId].present / data.courseStats[courseId].totalSessions) * 100).toFixed(2)}%`,
      })),
      records: data.attendance.map((record: any) => ({
        date: record.date,
        courseName: record.courseName,
        status: record.status,
        studentName: record.studentName,
      })),
    };
  }
  
  /**
   * Format grades report
   * @param data - Report data
   * @param headings - Translated headings
   * @returns Formatted report
   */
  private static formatGradesReport(
    data: any,
    headings: Record<string, string>
  ): any {
    return {
      title: headings.title,
      generatedDate: new Date().toISOString(),
      summary: {
        totalGrades: data.stats.totalGrades,
        averageMark: data.stats.averageMark.toFixed(2),
        distribution: Object.keys(data.stats.gradeDistribution).map((grade) => ({
          grade,
          count: data.stats.gradeDistribution[grade],
          percentage: 
            `${((data.stats.gradeDistribution[grade] / data.stats.totalGrades) * 100).toFixed(2)}%`,
        })),
      },
      courseStats: Object.keys(data.courseStats).map((courseId) => ({
        courseName: data.courseStats[courseId].courseName,
        grade: data.courseStats[courseId].grade,
        mark: data.courseStats[courseId].mark,
      })),
      studentStats: Object.keys(data.studentStats).map((studentId) => ({
        studentName: data.studentStats[studentId].studentName,
        grade: data.studentStats[studentId].grade,
        mark: data.studentStats[studentId].mark,
      })),
      grades: data.grades.map((grade: any) => ({
        studentName: grade.studentName,
        courseName: grade.courseName,
        grade: grade.grade,
        marks: grade.marks,
        status: grade.status,
      })),
    };
  }
  
  /**
   * Format inmate report
   * @param data - Report data
   * @param headings - Translated headings
   * @returns Formatted report
   */
  private static formatInmateReport(
    data: any,
    headings: Record<string, string>
  ): any {
    return {
      title: headings.title,
      generatedDate: new Date().toISOString(),
      inmate: {
        name: `${data.inmate.firstName} ${data.inmate.lastName}`,
        id: data.inmate.id,
        inmateNumber: data.inmate.inmateNumber,
        dob: data.inmate.dateOfBirth,
        entryDate: data.inmate.entryDate,
        expectedReleaseDate: data.inmate.expectedReleaseDate,
      },
      enrollmentStatus: {
        enrolledCourses: data.enrollmentStatus.enrolledCourses,
        completedCourses: data.enrollmentStatus.completedCourses,
        progress: `${data.enrollmentStatus.progress.toFixed(2)}%`,
      },
      academicPerformance: {
        attendanceRate: `${data.academicPerformance.attendanceRate.toFixed(2)}%`,
        averageGrade: data.academicPerformance.averageGrade.toFixed(2),
        examResults: data.academicPerformance.examResults.map((result: any) => ({
          examName: result.examName,
          courseName: result.courseName,
          marks: result.marks,
          totalMarks: result.totalMarks,
          percentage: result.percentage,
          grade: result.grade,
        })),
      },
      detailedRecords: {
        attendance: data.detailedRecords.attendance.map((record: any) => ({
          date: record.date,
          courseName: record.courseName,
          status: record.status,
        })),
        grades: data.detailedRecords.grades.map((grade: any) => ({
          courseName: grade.courseName,
          grade: grade.grade,
          marks: grade.marks,
          status: grade.status,
        })),
      },
    };
  }
} 