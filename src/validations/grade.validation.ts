import Joi from 'joi';
import { ApprovalStatus } from '../models/pending_approval.model';

/**
 * Validation schema for creating a grade
 */
export const createGradeSchema = Joi.object({
  studentId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Student ID is required',
    'string.guid': 'Student ID must be a valid UUID',
    'any.required': 'Student ID is required',
  }),
  
  courseId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Course ID is required',
    'string.guid': 'Course ID must be a valid UUID',
    'any.required': 'Course ID is required',
  }),
  
  marks: Joi.number().required().min(0).max(100).messages({
    'number.base': 'Marks must be a number',
    'number.min': 'Marks must be between 0 and 100',
    'number.max': 'Marks must be between 0 and 100',
    'any.required': 'Marks are required',
  }),
});

/**
 * Validation schema for requesting a grade update
 */
export const updateGradeRequestSchema = Joi.object({
  marks: Joi.number().required().min(0).max(100).messages({
    'number.base': 'Marks must be a number',
    'number.min': 'Marks must be between 0 and 100',
    'number.max': 'Marks must be between 0 and 100',
    'any.required': 'Marks are required',
  }),
  
  reason: Joi.string().min(5).max(500).messages({
    'string.min': 'Reason must be at least 5 characters',
    'string.max': 'Reason cannot exceed 500 characters',
  }),
});

/**
 * Validation schema for approving/rejecting a grade update
 */
export const processApprovalSchema = Joi.object({
  status: Joi.string().required().valid(
    ApprovalStatus.APPROVED,
    ApprovalStatus.REJECTED
  ).messages({
    'string.empty': 'Status is required',
    'any.only': 'Status must be either "APPROVED" or "REJECTED"',
    'any.required': 'Status is required',
  }),
});

/**
 * Validation schema for grade filters
 */
export const filterGradeSchema = Joi.object({
  studentId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  courseId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  page: Joi.number().integer().min(1).default(1),
  
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 