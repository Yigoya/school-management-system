import { Request, Response } from 'express';
import { Student, StudentCreate, StudentFilter } from '../models/student.model';
import { logger } from '../utils/logger';
import { BaseController } from './base.controller';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

/**
 * Configure multer for file uploads
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'students');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const fileName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, fileName);
  },
});

export const studentUpload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only jpeg and png
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG and PNG files are allowed'));
    }
  },
});

export class StudentController extends BaseController {
  /**
   * Create a new student (Admin only)
   * @route POST /api/v1/students
   */
  async create(req: Request, res: Response): Promise<Response> {
    try {
      const studentData: StudentCreate = req.body;

      // Add photoPath if file was uploaded
      if (req.file) {
        studentData.photoPath = `/uploads/students/${req.file.filename}`;
      }

      // Create student
      const student = await Student.create(studentData);

      // Log student creation
      logger.info(`Student created: ${student.id}`, {
        userId: req.user?.userId,
        action: 'STUDENT_CREATE',
        studentId: student.id,
      });

      return this.sendSuccess(
        res,
        {
          studentId: student.id,
          name: student.name,
          eduType: student.eduType,
          language: student.language,
        },
        201,
        'Student registered successfully'
      );
    } catch (error) {
      logger.error(`Error creating student: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_CREATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error registering student',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get student by ID (Admin, Teacher, own Student)
   * @route GET /api/v1/students/:id
   */
  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';
      const isOwnProfile = req.user?.userId === id;

      // Check if user has permission to access this student
      if (!isAdmin && !isTeacher && !isOwnProfile) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Get student with admin privileges if ADMIN
      const student = await Student.findById(id, false, isAdmin);

      if (!student) {
        return this.sendError(res, 404, 'Student not found');
      }

      // Filter fields for student role (own profile)
      if (!isAdmin && !isTeacher && isOwnProfile) {
        // Return limited fields for student's own profile
        const limitedStudent = {
          id: student.id,
          name: student.name,
          fatherName: student.fatherName,
          grandfatherName: student.grandfatherName,
          gender: student.gender,
          dob: student.dob,
          age: student.age,
          email: student.email,
          phone: student.phone,
          eduType: student.eduType,
          academicYear: student.academicYear,
          batchNumber: student.batchNumber,
          language: student.language,
          photoPath: student.photoPath,
          specialSupport: student.specialSupport,
          emergencyContact: student.emergencyContact,
        };

        return this.sendSuccess(res, limitedStudent);
      }

      // Return full data for admin/teacher roles
      return this.sendSuccess(res, student);
    } catch (error) {
      logger.error(`Error getting student: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_GET_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving student',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Get students with filters (Admin, Teacher)
   * @route GET /api/v1/students
   */
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const isAdmin = req.user?.role === 'ADMIN';
      const isTeacher = req.user?.role === 'TEACHER';

      // Only admin and teachers can list students
      if (!isAdmin && !isTeacher) {
        return this.sendError(res, 403, 'Access denied');
      }

      // Parse query parameters
      const filter: StudentFilter = {
        eduType: req.query.eduType as any,
        academicYear: req.query.academicYear as string,
        batchNumber: req.query.batchNumber as string,
        currentStatus: req.query.currentStatus as any,
        language: req.query.language as any,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      // Get filtered students
      const { students, total, page, limit } = await Student.findAll(filter);

      // Log student list access
      logger.info(`Students list accessed`, {
        userId: req.user?.userId,
        action: 'STUDENT_LIST_ACCESS',
        filter,
      });

      return this.sendSuccess(res, {
        students,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      logger.error(`Error listing students: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_LIST_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error retrieving students',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Update student information (Admin only)
   * @route PUT /api/v1/students/:id
   */
  async update(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Add photoPath if file was uploaded
      if (req.file) {
        updateData.photoPath = `/uploads/students/${req.file.filename}`;
      }

      // Update student
      const student = await Student.update(id, updateData);

      if (!student) {
        return this.sendError(res, 404, 'Student not found');
      }

      // Log student update
      logger.info(`Student updated: ${id}`, {
        userId: req.user?.userId,
        action: 'STUDENT_UPDATE',
        studentId: id,
        fields: Object.keys(updateData),
      });

      return this.sendSuccess(
        res,
        student,
        200,
        'Student updated successfully'
      );
    } catch (error) {
      logger.error(`Error updating student: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_UPDATE_ERROR',
        error: (error as Error).message,
      });

      if ((error as Error).message.includes('already in use')) {
        return this.sendError(res, 409, (error as Error).message);
      }

      return this.sendError(
        res,
        500,
        'Error updating student',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Soft delete a student (Admin only)
   * @route DELETE /api/v1/students/:id
   */
  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      // Delete student (soft delete)
      const success = await Student.delete(id);

      if (!success) {
        return this.sendError(res, 404, 'Student not found');
      }

      // Log student deletion
      logger.info(`Student deleted: ${id}`, {
        userId: req.user?.userId,
        action: 'STUDENT_DELETE',
        studentId: id,
      });

      return this.sendSuccess(res, null, 200, 'Student deleted successfully');
    } catch (error) {
      logger.error(`Error deleting student: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_DELETE_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error deleting student',
        { error: (error as Error).message }
      );
    }
  }

  /**
   * Upload student photo
   * @route POST /api/v1/students/:id/photo
   */
  async uploadPhoto(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      if (!req.file) {
        return this.sendError(res, 400, 'No photo uploaded');
      }

      // Check if student exists
      const student = await Student.findById(id);

      if (!student) {
        return this.sendError(res, 404, 'Student not found');
      }

      // Update student photo path in database
      const filePath = `/uploads/students/${req.file.filename}`;
      await Student.update(id, { photoPath: filePath });

      // Log photo upload
      logger.info(`Student photo uploaded: ${id}`, {
        userId: req.user?.userId,
        action: 'STUDENT_PHOTO_UPLOAD',
        studentId: id,
        filePath,
      });

      return this.sendSuccess(
        res,
        { photoPath: filePath },
        200,
        'Photo uploaded successfully'
      );
    } catch (error) {
      logger.error(`Error uploading student photo: ${(error as Error).message}`, {
        userId: req.user?.userId,
        action: 'STUDENT_PHOTO_UPLOAD_ERROR',
        error: (error as Error).message,
      });

      return this.sendError(
        res,
        500,
        'Error uploading photo',
        { error: (error as Error).message }
      );
    }
  }
} 