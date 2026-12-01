import { Request, Response } from 'express';
import { Report, ReportType, ReportLanguage, ReportStatus } from '../models/report.model';
import { logger } from '../utils/logger';
import { validateReportCreation } from '../validations/report.validations';

export class ReportController {
  /**
   * Create a new report
   * @route POST /api/v1/reports
   */
  static async createReport(req: Request, res: Response) {
    try {
      // Validate request body
      const { error, value } = validateReportCreation(req.body);
      if (error) {
        return res.status(400).json({
          error: error.details[0].message,
          status: 'error',
        });
      }

      // Add user ID from authenticated user
      const reportData = {
        ...value,
        generatedBy: req.user.id,
      };

      // Create report
      const report = await Report.create(reportData);

      logger.info(`Report creation initiated by user: ${req.user.id}`, {
        action: 'API_CREATE_REPORT',
        reportId: report.id,
        type: report.type,
      });

      return res.status(201).json({
        data: report,
        status: 'success',
        message: 'Report generation initiated successfully. Please check status later.',
      });
    } catch (error) {
      logger.error(`Error creating report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Get a report by ID
   * @route GET /api/v1/reports/:id
   */
  static async getReport(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Get report
      const report = await Report.findById(id);
      if (!report) {
        return res.status(404).json({
          error: 'Report not found',
          status: 'error',
        });
      }

      // Check if user has permission to access this report
      if (req.user.role !== 'ADMIN' && report.generatedBy !== req.user.id) {
        return res.status(403).json({
          error: 'You do not have permission to access this report',
          status: 'error',
        });
      }

      return res.status(200).json({
        data: report,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error getting report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Get all reports with filters
   * @route GET /api/v1/reports
   */
  static async getReports(req: Request, res: Response) {
    try {
      // Extract query parameters
      const {
        type,
        status,
        language,
        startDate,
        endDate,
        page = 1,
        limit = 10,
      } = req.query;

      // Build filter
      const filter: any = {
        page: parseInt(page as string, 10),
        limit: parseInt(limit as string, 10),
      };

      if (type) filter.type = type as ReportType;
      if (status) filter.status = status as ReportStatus;
      if (language) filter.language = language as ReportLanguage;
      
      if (startDate) filter.startDate = new Date(startDate as string);
      if (endDate) filter.endDate = new Date(endDate as string);

      // For non-admin users, limit to their own reports
      if (req.user.role !== 'ADMIN') {
        filter.generatedBy = req.user.id;
      }

      // Get reports
      const reports = await Report.findAll(filter);

      return res.status(200).json({
        data: reports,
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error getting reports: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Delete a report
   * @route DELETE /api/v1/reports/:id
   */
  static async deleteReport(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Check if report exists
      const report = await Report.findById(id);
      if (!report) {
        return res.status(404).json({
          error: 'Report not found',
          status: 'error',
        });
      }

      // Check if user has permission to delete this report
      if (req.user.role !== 'ADMIN' && report.generatedBy !== req.user.id) {
        return res.status(403).json({
          error: 'You do not have permission to delete this report',
          status: 'error',
        });
      }

      // Delete report
      const success = await Report.delete(id);

      if (!success) {
        return res.status(500).json({
          error: 'Failed to delete report',
          status: 'error',
        });
      }

      logger.info(`Report deleted: ${id} by user: ${req.user.id}`, {
        action: 'API_DELETE_REPORT',
        reportId: id,
      });

      return res.status(200).json({
        status: 'success',
        message: 'Report deleted successfully',
      });
    } catch (error) {
      logger.error(`Error deleting report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Get report download URL (if completed)
   * @route GET /api/v1/reports/:id/download
   */
  static async getReportDownloadUrl(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Get report
      const report = await Report.findById(id);
      if (!report) {
        return res.status(404).json({
          error: 'Report not found',
          status: 'error',
        });
      }

      // Check if user has permission to access this report
      if (req.user.role !== 'ADMIN' && report.generatedBy !== req.user.id) {
        return res.status(403).json({
          error: 'You do not have permission to access this report',
          status: 'error',
        });
      }

      // Check if report is completed
      if (report.status !== ReportStatus.COMPLETED) {
        return res.status(400).json({
          error: `Report is not ready for download. Current status: ${report.status}`,
          status: 'error',
        });
      }

      // Check if URL exists
      if (!report.url) {
        return res.status(500).json({
          error: 'Report URL not found',
          status: 'error',
        });
      }

      return res.status(200).json({
        data: { url: report.url },
        status: 'success',
      });
    } catch (error) {
      logger.error(`Error getting report download URL: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Generate student progress report
   * @route POST /api/v1/reports/student-progress
   */
  static async generateStudentProgressReport(req: Request, res: Response) {
    try {
      const { studentId, language = ReportLanguage.ENGLISH } = req.body;
      
      if (!studentId) {
        return res.status(400).json({
          error: 'Student ID is required',
          status: 'error',
        });
      }

      // Create report with student progress type
      const reportData = {
        type: ReportType.STUDENT_PROGRESS,
        language,
        parameters: {
          studentId,
          startDate: req.body.startDate,
          endDate: req.body.endDate,
        },
        generatedBy: req.user.id,
      };

      const report = await Report.create(reportData);

      return res.status(201).json({
        data: report,
        status: 'success',
        message: 'Student progress report generation initiated',
      });
    } catch (error) {
      logger.error(`Error generating student progress report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Generate attendance report
   * @route POST /api/v1/reports/attendance
   */
  static async generateAttendanceReport(req: Request, res: Response) {
    try {
      const {
        startDate,
        endDate,
        courseId,
        studentId,
        language = ReportLanguage.ENGLISH,
      } = req.body;
      
      if (!startDate || !endDate) {
        return res.status(400).json({
          error: 'Start and end dates are required',
          status: 'error',
        });
      }

      // Create report with attendance type
      const reportData = {
        type: ReportType.ATTENDANCE,
        language,
        parameters: {
          startDate,
          endDate,
          courseId,
          studentId,
        },
        generatedBy: req.user.id,
      };

      const report = await Report.create(reportData);

      return res.status(201).json({
        data: report,
        status: 'success',
        message: 'Attendance report generation initiated',
      });
    } catch (error) {
      logger.error(`Error generating attendance report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Generate grades report
   * @route POST /api/v1/reports/grades
   */
  static async generateGradesReport(req: Request, res: Response) {
    try {
      const {
        courseId,
        studentId,
        language = ReportLanguage.ENGLISH,
      } = req.body;
      
      if (!courseId && !studentId) {
        return res.status(400).json({
          error: 'Either course ID or student ID is required',
          status: 'error',
        });
      }

      // Create report with grades type
      const reportData = {
        type: ReportType.GRADES,
        language,
        parameters: {
          courseId,
          studentId,
        },
        generatedBy: req.user.id,
      };

      const report = await Report.create(reportData);

      return res.status(201).json({
        data: report,
        status: 'success',
        message: 'Grades report generation initiated',
      });
    } catch (error) {
      logger.error(`Error generating grades report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }

  /**
   * Generate inmate report
   * @route POST /api/v1/reports/inmate
   */
  static async generateInmateReport(req: Request, res: Response) {
    try {
      const {
        inmateId,
        language = ReportLanguage.ENGLISH,
      } = req.body;
      
      if (!inmateId) {
        return res.status(400).json({
          error: 'Inmate ID is required',
          status: 'error',
        });
      }

      // Create report with inmate type
      const reportData = {
        type: ReportType.INMATE,
        language,
        parameters: {
          inmateId,
        },
        generatedBy: req.user.id,
      };

      const report = await Report.create(reportData);

      return res.status(201).json({
        data: report,
        status: 'success',
        message: 'Inmate report generation initiated',
      });
    } catch (error) {
      logger.error(`Error generating inmate report: ${(error as Error).message}`);
      return res.status(500).json({
        error: (error as Error).message,
        status: 'error',
      });
    }
  }
} 