import Joi from 'joi';
import { DocumentType } from '../models/document.model';

// Convert enum to array for Joi validation
const documentTypes = Object.values(DocumentType);

/**
 * Document validation schemas
 */
export const documentSchemas = {
  /**
   * Schema for uploading a document
   * POST /api/v1/documents
   */
  uploadDocument: Joi.object({
    studentId: Joi.string().uuid().required().messages({
      'string.uuid': 'Student ID must be a valid UUID',
      'any.required': 'Student ID is required'
    }),
    type: Joi.string().valid(...documentTypes).required().messages({
      'any.only': `Document type must be one of: ${documentTypes.join(', ')}`,
      'any.required': 'Document type is required'
    }),
    title: Joi.string().max(100).messages({
      'string.max': 'Title cannot exceed 100 characters'
    }),
    description: Joi.string().max(500).messages({
      'string.max': 'Description cannot exceed 500 characters'
    })
    // Note: File validation is handled by multer middleware
  }),

  /**
   * Schema for document ID param validation
   * GET /api/v1/documents/:id
   * DELETE /api/v1/documents/:id
   */
  documentId: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'Document ID must be a valid UUID',
      'any.required': 'Document ID is required'
    })
  }),

  /**
   * Schema for listing student documents
   * GET /api/v1/documents/student/:studentId
   */
  listDocuments: Joi.object({
    studentId: Joi.string().uuid().required().messages({
      'string.uuid': 'Student ID must be a valid UUID',
      'any.required': 'Student ID is required'
    })
  }),

  /**
   * Schema for query parameters when listing documents
   */
  documentListQuery: Joi.object({
    type: Joi.string().valid(...documentTypes).messages({
      'any.only': `Document type must be one of: ${documentTypes.join(', ')}`
    }),
    page: Joi.number().integer().min(1).messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1'
    }),
    limit: Joi.number().integer().min(1).max(100).messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100'
    })
  })
}; 