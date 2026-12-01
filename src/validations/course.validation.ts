import Joi from 'joi';

/**
 * Validation schema for multilingual name object
 */
const multilingualNameSchema = Joi.object({
  AMHARIC: Joi.string().min(2).max(100),
  ENGLISH: Joi.string().min(2).max(100),
  AFAN_OROMO: Joi.string().min(2).max(100),
}).min(1).message('Course name must be provided in at least one language');

/**
 * Validation schema for creating a course
 */
export const createCourseSchema = Joi.object({
  code: Joi.string().required().trim().min(2).max(20).pattern(/^[A-Za-z0-9\-_]+$/).messages({
    'string.empty': 'Course code is required',
    'string.min': 'Course code must be at least 2 characters',
    'string.max': 'Course code cannot exceed 20 characters',
    'string.pattern.base': 'Course code must contain only letters, numbers, hyphens, and underscores',
    'any.required': 'Course code is required',
  }),
  
  name: multilingualNameSchema.required().messages({
    'any.required': 'Course name is required',
  }),
  
  level: Joi.string().required().valid(
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'COLLEGE'
  ).messages({
    'any.required': 'Course level is required',
    'any.only': 'Course level must be one of: 1-12, COLLEGE',
  }),
  
  department: Joi.string().required().trim().min(2).max(100).messages({
    'string.empty': 'Department is required',
    'string.min': 'Department must be at least 2 characters',
    'string.max': 'Department cannot exceed 100 characters',
    'any.required': 'Department is required',
  }),
  
  description: Joi.string().trim().min(10).max(1000),
  
  credits: Joi.number().required().min(0).max(100).messages({
    'number.base': 'Credits must be a number',
    'number.min': 'Credits cannot be negative',
    'number.max': 'Credits cannot exceed 100',
    'any.required': 'Credits is required',
  }),
  
  duration: Joi.string().required().trim().min(2).max(50).messages({
    'string.empty': 'Duration is required',
    'string.min': 'Duration must be at least 2 characters',
    'string.max': 'Duration cannot exceed 50 characters',
    'any.required': 'Duration is required',
  }),
  
  language: Joi.string().required().valid(
    'AMHARIC', 'ENGLISH', 'AFAN_OROMO'
  ).messages({
    'any.required': 'Course language is required',
    'any.only': 'Course language must be one of: AMHARIC, ENGLISH, AFAN_OROMO',
  }),
  
  teacherId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Teacher ID is required',
    'string.guid': 'Teacher ID must be a valid UUID',
    'any.required': 'Teacher ID is required',
  }),
  
  programId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Program ID is required',
    'string.guid': 'Program ID must be a valid UUID',
    'any.required': 'Program ID is required',
  }),
});

/**
 * Validation schema for updating a course
 */
export const updateCourseSchema = Joi.object({
  code: Joi.string().trim().min(2).max(20).pattern(/^[A-Za-z0-9\-_]+$/).messages({
    'string.min': 'Course code must be at least 2 characters',
    'string.max': 'Course code cannot exceed 20 characters',
    'string.pattern.base': 'Course code must contain only letters, numbers, hyphens, and underscores',
  }),
  
  name: multilingualNameSchema,
  
  level: Joi.string().valid(
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'COLLEGE'
  ).messages({
    'any.only': 'Course level must be one of: 1-12, COLLEGE',
  }),
  
  department: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Department must be at least 2 characters',
    'string.max': 'Department cannot exceed 100 characters',
  }),
  
  description: Joi.string().trim().min(10).max(1000),
  
  credits: Joi.number().min(0).max(100).messages({
    'number.base': 'Credits must be a number',
    'number.min': 'Credits cannot be negative',
    'number.max': 'Credits cannot exceed 100',
  }),
  
  duration: Joi.string().trim().min(2).max(50).messages({
    'string.min': 'Duration must be at least 2 characters',
    'string.max': 'Duration cannot exceed 50 characters',
  }),
  
  language: Joi.string().valid(
    'AMHARIC', 'ENGLISH', 'AFAN_OROMO'
  ).messages({
    'any.only': 'Course language must be one of: AMHARIC, ENGLISH, AFAN_OROMO',
  }),
  
  teacherId: Joi.string().guid({
    version: ['uuidv4']
  }).messages({
    'string.guid': 'Teacher ID must be a valid UUID',
  }),
  
  programId: Joi.string().guid({
    version: ['uuidv4']
  }).messages({
    'string.guid': 'Program ID must be a valid UUID',
  }),
});

/**
 * Validation schema for course filters
 */
export const filterCourseSchema = Joi.object({
  level: Joi.string().valid(
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'COLLEGE'
  ),
  
  department: Joi.string().trim(),
  
  language: Joi.string().valid(
    'AMHARIC', 'ENGLISH', 'AFAN_OROMO'
  ),
  
  search: Joi.string().trim().min(1),
  
  teacherId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  page: Joi.number().integer().min(1).default(1),
  
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 