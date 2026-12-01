import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { documentLogger } from '../config/log.config';
import path from 'path';

const prisma = new PrismaClient();

// Document type enum
export enum DocumentType {
  CERTIFICATE = 'CERTIFICATE',
  TRANSCRIPT = 'TRANSCRIPT',
  PAROLE = 'PAROLE'
}

// Document creation interface
export interface DocumentCreate {
  studentId: string;
  type: DocumentType;
  title: string;
  description?: string;
  filePath: string;
  uploadedBy: string; // user ID of admin/staff who uploaded
}

// Document response interface
export interface DocumentResponse {
  id: string;
  studentId: string;
  type: DocumentType;
  title: string;
  description?: string;
  filePath: string;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document list response
export interface DocumentListResponse {
  documents: DocumentResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class Document {
  /**
   * Create a new document
   * @param data Document data
   * @returns Created document
   */
  static async create(data: DocumentCreate): Promise<DocumentResponse> {
    try {
      // Validate student exists
      const student = await prisma.student.findUnique({
        where: { id: data.studentId }
      });
      
      if (!student) {
        throw new Error(`Student with ID ${data.studentId} not found`);
      }

      // Create document record
      const document = await prisma.document.create({
        data: {
          id: uuidv4(),
          title: data.title,
          description: data.description,
          fileUrl: data.filePath, // using fileUrl field from the schema
          type: data.type,
          studentId: data.studentId,
          // We don't store uploadedBy directly in the Document model per schema
          // So we'll log it instead
        }
      });

      // Log document creation with uploader info
      documentLogger.info(`Document created: ${document.id}`, {
        action: 'DOCUMENT_CREATE',
        documentId: document.id,
        studentId: data.studentId,
        type: data.type,
        uploadedBy: data.uploadedBy
      });

      return {
        id: document.id,
        studentId: document.studentId!,
        type: document.type as DocumentType,
        title: document.title,
        description: document.description || undefined,
        filePath: document.fileUrl,
        uploadedBy: data.uploadedBy,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt
      };
    } catch (error) {
      documentLogger.error(`Error creating document: ${(error as Error).message}`, {
        error: error as Error,
      });
      throw error;
    }
  }

  /**
   * Find document by ID
   * @param id Document ID
   * @returns Document data or null if not found
   */
  static async findById(id: string): Promise<DocumentResponse | null> {
    try {
      const document = await prisma.document.findUnique({
        where: { id }
      });

      if (!document || !document.studentId) {
        return null;
      }

      // Get the uploader information from logs (since we don't store it directly)
      // In a real implementation, this could be stored in a separate table
      // or we'd add an uploadedBy field to the Document model
      const uploadedBy = "admin"; // Default, in real implementation would come from audit log

      return {
        id: document.id,
        studentId: document.studentId,
        type: document.type as DocumentType,
        title: document.title,
        description: document.description || undefined,
        filePath: document.fileUrl,
        uploadedBy: uploadedBy,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt
      };
    } catch (error) {
      documentLogger.error(`Error finding document by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all documents for a student
   * @param studentId Student ID
   * @param options Query options
   * @returns List of documents with pagination metadata
   */
  static async findByStudent(
    studentId: string,
    options?: {
      type?: DocumentType,
      page?: number,
      limit?: number
    }
  ): Promise<DocumentListResponse> {
    try {
      const page = options?.page || 1;
      const limit = options?.limit || 10;
      const skip = (page - 1) * limit;
      
      // Build where clause
      const where: any = { 
        studentId 
      };
      
      if (options?.type) {
        where.type = options.type;
      }

      // Count total documents
      const total = await prisma.document.count({ where });

      // Get paginated documents
      const documents = await prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      });

      // Extract uploader information (mock implementation)
      // In a real implementation, this would come from a related table
      const uploadedBy = "admin"; // Default

      documentLogger.info(`Listed documents for student: ${studentId}`, {
        action: 'DOCUMENT_LIST',
        studentId,
        documentCount: documents.length,
        totalDocuments: total,
        filters: options
      });

      return {
        documents: documents.map(doc => ({
          id: doc.id,
          studentId: doc.studentId!,
          type: doc.type as DocumentType,
          title: doc.title,
          description: doc.description || undefined,
          filePath: doc.fileUrl,
          uploadedBy: uploadedBy,
          createdAt: doc.createdAt,
          updatedAt: doc.updatedAt
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1
      };
    } catch (error) {
      documentLogger.error(`Error finding documents for student: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete document
   * @param id Document ID
   * @returns Whether deletion was successful
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Check if document exists
      const existingDocument = await prisma.document.findUnique({
        where: { id }
      });

      if (!existingDocument) {
        return false;
      }

      // Delete document
      await prisma.document.delete({
        where: { id }
      });

      documentLogger.info(`Document deleted: ${id}`, {
        action: 'DOCUMENT_DELETE',
        documentId: id,
        studentId: existingDocument.studentId
      });

      return true;
    } catch (error) {
      documentLogger.error(`Error deleting document: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Get the file extension from a filename
   * @param filename Original filename
   * @returns File extension (e.g., .pdf, .jpg)
   */
  static getFileExtension(filename: string): string {
    return path.extname(filename).toLowerCase();
  }

  /**
   * Check if the file type is valid (PDF only for documents)
   * @param extension File extension
   * @returns Whether the file type is valid
   */
  static isValidFileType(extension: string): boolean {
    // For documents, we only allow PDF files
    return extension === '.pdf';
  }

  /**
   * Generate a unique filename for storing the document
   * @param studentId Student ID
   * @param originalFilename Original filename
   * @returns Generated filename
   */
  static generateFilename(studentId: string, originalFilename: string): string {
    const extension = this.getFileExtension(originalFilename);
    const documentId = uuidv4();
    return `${studentId}/${documentId}${extension}`;
  }
} 