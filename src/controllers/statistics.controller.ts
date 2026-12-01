import { Request, Response } from 'express';
import { StatisticsService } from '../services/statistics.service';
import { logger } from '../utils/logger';

export class StatisticsController {
  /**
   * Get enrollment statistics
   * @route GET /api/v1/statistics/enrollment
   */
  static async getEnrollmentStats(req: Request, res: Response) {
    try {
      const stats = await StatisticsService.getEnrollmentStats();
      
      return res.status(200).json({
        data: stats,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error fetching enrollment statistics: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
  
  /**
   * Get performance statistics
   * @route GET /api/v1/statistics/performance
   */
  static async getPerformanceStats(req: Request, res: Response) {
    try {
      const stats = await StatisticsService.getPerformanceStats();
      
      return res.status(200).json({
        data: stats,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error fetching performance statistics: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
  
  /**
   * Get inmate education statistics
   * @route GET /api/v1/statistics/inmates
   */
  static async getInmateEducationStats(req: Request, res: Response) {
    try {
      const stats = await StatisticsService.getInmateEducationStats();
      
      return res.status(200).json({
        data: stats,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error fetching inmate education statistics: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
  
  /**
   * Get teacher statistics
   * @route GET /api/v1/statistics/teachers
   */
  static async getTeacherStats(req: Request, res: Response) {
    try {
      const stats = await StatisticsService.getTeacherStats();
      
      return res.status(200).json({
        data: stats,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error fetching teacher statistics: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
  
  /**
   * Get dashboard overview statistics
   * @route GET /api/v1/statistics/dashboard
   */
  static async getDashboardStats(req: Request, res: Response) {
    try {
      // Get key statistics from different services
      const [enrollmentStats, performanceStats, inmateStats] = await Promise.all([
        StatisticsService.getEnrollmentStats(),
        StatisticsService.getPerformanceStats(),
        StatisticsService.getInmateEducationStats(),
      ]);
      
      // Compile dashboard overview
      const dashboardStats = {
        totals: {
          students: enrollmentStats.totalStudents,
          teachers: enrollmentStats.totalTeachers,
          courses: enrollmentStats.totalCourses,
          inmatesEnrolled: inmateStats.totalEnrolled,
        },
        performance: {
          attendanceRate: performanceStats.attendanceRate,
          courseCompletionRate: inmateStats.courseCompletion.completionRate,
        },
        topCourses: enrollmentStats.topCourses.slice(0, 5),
        recentEnrollments: enrollmentStats.enrollmentTrends,
        gradeDistribution: performanceStats.gradeDistribution,
      };
      
      return res.status(200).json({
        data: dashboardStats,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error fetching dashboard statistics: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
} 