import { Request, Response } from 'express';
import { BaseController } from './base.controller';
import { Document, DocumentType } from '../models/document.model';
import { Student } from '../models/student.model';
import { logger } from '../utils/logger';
import { documentLogger } from '../config/log.config';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { 
  saveFile, 
  readFile, 
  getDocumentPath, 
  fileExists 
} from '../utils/document';

const UPLOAD_DIR = 'uploads/documents';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export class DocumentController extends BaseController {
  /**
   * Upload a new document
   * @route POST /api/v1/documents
   */
  async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, type, title, description } = req.body;
      const file = req.file;

      // Check if file is provided
      if (!file) {
        this.sendError(res, 400, 'No file uploaded');
        return;
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        this.sendError(res, 400, `File size exceeds limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
        return;
      }

      // Validate file type (PDF only)
      const fileExtension = path.extname(file.originalname).toLowerCase();
      if (fileExtension !== '.pdf') {
        this.sendError(res, 400, 'Only PDF files are allowed');
        return;
      }

      // Validate document type
      if (!Object.values(DocumentType).includes(type as DocumentType)) {
        this.sendError(res, 400, 'Invalid document type');
        return;
      }

      // Validate student exists
      const student = await Student.findById(studentId);
      if (!student) {
        this.sendError(res, 404, 'Student not found');
        return;
      }

      // Generate a unique document ID
      const documentId = uuidv4();
      
      // Create file path and save file
      const filePath = getDocumentPath(studentId, documentId, fileExtension);
      const absoluteFilePath = path.join(process.cwd(), filePath);
      
      // Read file buffer from multer
      const fileBuffer = fs.readFileSync(file.path);
      
      // Save file to disk
      await saveFile(absoluteFilePath, fileBuffer);
      
      // Delete temporary file (if using multer memory storage)
      if (file.path) {
        fs.unlinkSync(file.path);
      }
      
      // Create document record in database
      const document = await Document.create({
        studentId,
        type: type as DocumentType,
        title: title || file.originalname,
        description,
        filePath,
        uploadedBy: req.user!.id // Admin/Staff ID from authentication
      });

      // Log document upload
      documentLogger.info(`Document uploaded: ${document.id}`, {
        action: 'DOCUMENT_UPLOAD',
        documentId: document.id,
        studentId,
        type,
        uploadedBy: req.user!.id,
        filename: file.originalname,
        fileSize: file.size
      });

      this.sendSuccess(res, {
        documentId: document.id,
        studentId: document.studentId,
        type: document.type,
        title: document.title,
        createdAt: document.createdAt
      }, 201);
    } catch (error) {
      documentLogger.error(`Error uploading document: ${(error as Error).message}`);
      this.sendError(res, 500, 'Error uploading document');
    }
  }

  /**
   * Download a document by ID
   * @route GET /api/v1/documents/:id
   */
  async downloadDocument(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Find document in database
      const document = await Document.findById(id);
      if (!document) {
        this.sendError(res, 404, 'Document not found');
        return;
      }

      // Get the file path
      const absoluteFilePath = path.join(process.cwd(), document.filePath);

      // Check if file exists
      const exists = await fileExists(absoluteFilePath);
      if (!exists) {
        documentLogger.error(`Document file not found: ${absoluteFilePath}`);
        this.sendError(res, 404, 'Document file not found');
        return;
      }

      // Log document download
      documentLogger.info(`Document downloaded: ${document.id}`, {
        action: 'DOCUMENT_DOWNLOAD',
        documentId: document.id,
        studentId: document.studentId,
        downloadedBy: req.user!.id
      });

      // Send file
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${document.title}.pdf"`);
      
      // Read and send file
      const fileData = await readFile(absoluteFilePath);
      res.send(fileData);
    } catch (error) {
      documentLogger.error(`Error downloading document: ${(error as Error).message}`);
      this.sendError(res, 500, 'Error downloading document');
    }
  }

  /**
   * List all documents for a student
   * @route GET /api/v1/documents/student/:studentId
   */
  async listStudentDocuments(req: Request, res: Response): Promise<void> {
    try {
      const { studentId } = req.params;
      const { type, page, limit } = req.query;

      // Validate student exists
      const student = await Student.findById(studentId);
      if (!student) {
        this.sendError(res, 404, 'Student not found');
        return;
      }

      // Parse query parameters
      const options = {
        type: type as DocumentType | undefined,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined
      };

      // Get documents
      const result = await Document.findByStudent(studentId, options);

      // Log document listing
      documentLogger.info(`Listed documents for student: ${studentId}`, {
        action: 'DOCUMENT_LIST',
        studentId,
        queryParams: req.query,
        resultCount: result.documents.length,
        totalCount: result.total,
        requestedBy: req.user!.id
      });

      this.sendSuccess(res, result);
    } catch (error) {
      documentLogger.error(`Error listing student documents: ${(error as Error).message}`);
      this.sendError(res, 500, 'Error listing student documents');
    }
  }

  /**
   * Delete a document by ID
   * @route DELETE /api/v1/documents/:id
   */
  async deleteDocument(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Find document in database
      const document = await Document.findById(id);
      if (!document) {
        this.sendError(res, 404, 'Document not found');
        return;
      }

      // Get the file path
      const absoluteFilePath = path.join(process.cwd(), document.filePath);

      // Delete document from database
      const success = await Document.delete(id);
      if (!success) {
        this.sendError(res, 500, 'Failed to delete document record');
        return;
      }

      // Try to delete file from disk
      try {
        if (await fileExists(absoluteFilePath)) {
          fs.unlinkSync(absoluteFilePath);
        }
      } catch (error) {
        documentLogger.warn(`Failed to delete document file: ${absoluteFilePath}`, {
          error: error as Error
        });
        // Continue even if file deletion fails
      }

      // Log document deletion
      documentLogger.info(`Document deleted: ${id}`, {
        action: 'DOCUMENT_DELETE',
        documentId: id,
        studentId: document.studentId,
        deletedBy: req.user!.id
      });

      this.sendSuccess(res, {
        success: true,
        message: 'Document successfully deleted'
      });
    } catch (error) {
      documentLogger.error(`Error deleting document: ${(error as Error).message}`);
      this.sendError(res, 500, 'Error deleting document');
    }
  }
} 