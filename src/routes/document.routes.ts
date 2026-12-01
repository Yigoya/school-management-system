import express from 'express';
import { DocumentController } from '../controllers/document.controller';
import { authenticate, restrictTo } from '../middleware/auth.middleware';
import multer from 'multer';
import path from 'path';
import { validate } from '../middleware/validation.middleware';
import { documentSchemas } from '../validations/document.validation';

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/temp'); // Temporary storage before validation and processing
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Create upload middleware with 5MB limit for PDF files only
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

const router = express.Router();
const documentController = new DocumentController();

// Only admin can access document endpoints
const adminOnly = restrictTo(['ADMIN']);

// Ensure temp directory exists
import fs from 'fs';
import { logger } from '../utils/logger';
const tempDir = path.join(process.cwd(), 'uploads/temp');
if (!fs.existsSync(tempDir)) {
  try {
    fs.mkdirSync(tempDir, { recursive: true });
    logger.info('Created temp upload directory');
  } catch (error) {
    logger.error(`Failed to create temp upload directory: ${(error as Error).message}`);
  }
}

/**
 * @swagger
 * /api/v1/documents:
 *   post:
 *     summary: Upload a new document
 *     description: Upload a document for a student (Admin only)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               studentId:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [CERTIFICATE, TRANSCRIPT, PAROLE]
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               file:
 *                 type: string
 *                 format: binary
 *             required:
 *               - studentId
 *               - type
 *               - file
 *     responses:
 *       201:
 *         description: Document uploaded successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Student not found
 */
router.post(
  '/',
  authenticate,
  adminOnly,
  upload.single('file'),
  validate(documentSchemas.uploadDocument),
  documentController.uploadDocument.bind(documentController)
);

/**
 * @swagger
 * /api/v1/documents/{id}:
 *   get:
 *     summary: Download a document
 *     description: Download a document by ID (Admin only)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *     responses:
 *       200:
 *         description: Document file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Document not found
 */
router.get(
  '/:id',
  authenticate,
  adminOnly,
  documentController.downloadDocument.bind(documentController)
);

/**
 * @swagger
 * /api/v1/documents/student/{studentId}:
 *   get:
 *     summary: List student documents
 *     description: Get a list of documents for a student (Admin only)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [CERTIFICATE, TRANSCRIPT, PAROLE]
 *         description: Document type filter
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of documents
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Student not found
 */
router.get(
  '/student/:studentId',
  authenticate,
  adminOnly,
  validate(documentSchemas.listDocuments, 'params'),
  documentController.listStudentDocuments.bind(documentController)
);

/**
 * @swagger
 * /api/v1/documents/{id}:
 *   delete:
 *     summary: Delete a document
 *     description: Delete a document by ID (Admin only)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *     responses:
 *       200:
 *         description: Document deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Document not found
 */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  documentController.deleteDocument.bind(documentController)
);

export default router; 