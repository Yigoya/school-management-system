import { Request } from 'express';
import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

// Ensure upload directories exist
const studentUploadsDir = path.join(process.cwd(), 'uploads', 'students');
const documentUploadsDir = path.join(process.cwd(), 'uploads', 'documents');

if (!fs.existsSync(studentUploadsDir)) {
  fs.mkdirSync(studentUploadsDir, { recursive: true });
}

if (!fs.existsSync(documentUploadsDir)) {
  fs.mkdirSync(documentUploadsDir, { recursive: true });
}

// Define allowed file types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg'];
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
];

// Custom file filter for images
const imageFileFilter = (
  req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Invalid file type. Only JPEG, JPG, and PNG files are allowed.'));
  }
};

// Custom file filter for documents
const documentFileFilter = (
  req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, and TXT files are allowed.'));
  }
};

// Storage configuration for student photos
const studentStorage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, studentUploadsDir);
  },
  filename: (req, file, callback) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    callback(null, uniqueName);
  },
});

// Storage configuration for documents
const documentStorage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, documentUploadsDir);
  },
  filename: (req, file, callback) => {
    const uniqueName = `${uuidv4()}_${file.originalname}`;
    callback(null, uniqueName);
  },
});

// Create multer instances
export const uploadStudentPhoto = multer({
  storage: studentStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB
  },
}).single('photo');

export const uploadDocument = multer({
  storage: documentStorage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 1024 * 1024 * 10, // 10MB
  },
}).single('document');

// Error handling wrapper for multer
export const handleFileUpload = (uploadMiddleware: any) => {
  return (req: Request, res: any, next: any) => {
    uploadMiddleware(req, res, (err: any) => {
      if (err) {
        logger.error(`File upload error: ${err.message}`);
        return res.status(400).json({
          status: 'error',
          message: err.message,
        });
      }
      next();
    });
  };
}; 