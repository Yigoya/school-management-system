import Joi from 'joi';

/**
 * Validation schema for creating a new exam
 */
export const createExamSchema = Joi.object({
  courseId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Course ID is required',
    'string.guid': 'Course ID must be a valid UUID',
    'any.required': 'Course ID is required',
  }),
  
  type: Joi.string().required().valid('WRITTEN', 'PRACTICAL', 'ORAL').messages({
    'string.empty': 'Exam type is required',
    'any.only': 'Exam type must be one of: WRITTEN, PRACTICAL, ORAL',
    'any.required': 'Exam type is required',
  }),
  
  date: Joi.date().iso().required().messages({
    'date.base': 'Date must be a valid date',
    'date.format': 'Date must be in ISO format',
    'any.required': 'Date is required',
  }),
  
  time: Joi.string().required().pattern(/^([0-9]{1,2}):([0-9]{2})-([0-9]{1,2}):([0-9]{2})$/).messages({
    'string.empty': 'Time is required',
    'string.pattern.base': 'Time must be in format HH:MM-HH:MM (e.g., 10:00-12:00)',
    'any.required': 'Time is required',
  }),
  
  location: Joi.string().required().max(255).messages({
    'string.empty': 'Location is required',
    'string.max': 'Location cannot exceed 255 characters',
    'any.required': 'Location is required',
  }),
  
  invigilatorId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Invigilator ID is required',
    'string.guid': 'Invigilator ID must be a valid UUID',
    'any.required': 'Invigilator ID is required',
  }),
});

/**
 * Validation schema for updating an exam
 */
export const updateExamSchema = Joi.object({
  type: Joi.string().valid('WRITTEN', 'PRACTICAL', 'ORAL').messages({
    'any.only': 'Exam type must be one of: WRITTEN, PRACTICAL, ORAL',
  }),
  
  date: Joi.date().iso().messages({
    'date.base': 'Date must be a valid date',
    'date.format': 'Date must be in ISO format',
  }),
  
  time: Joi.string().pattern(/^([0-9]{1,2}):([0-9]{2})-([0-9]{1,2}):([0-9]{2})$/).messages({
    'string.pattern.base': 'Time must be in format HH:MM-HH:MM (e.g., 10:00-12:00)',
  }),
  
  location: Joi.string().max(255).messages({
    'string.max': 'Location cannot exceed 255 characters',
  }),
  
  invigilatorId: Joi.string().guid({
    version: ['uuidv4']
  }).messages({
    'string.guid': 'Invigilator ID must be a valid UUID',
  }),
}).min(1);

/**
 * Validation schema for creating/updating exam results
 */
export const examResultSchema = Joi.object({
  studentId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Student ID is required',
    'string.guid': 'Student ID must be a valid UUID',
    'any.required': 'Student ID is required',
  }),
  
  marks: Joi.number().required().min(0).max(100).messages({
    'number.base': 'Marks must be a number',
    'number.min': 'Marks must be at least 0',
    'number.max': 'Marks cannot exceed 100',
    'any.required': 'Marks are required',
  }),
});

/**
 * Validation schema for filtering exams
 */
export const filterExamSchema = Joi.object({
  courseId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  type: Joi.string().valid('WRITTEN', 'PRACTICAL', 'ORAL'),
  
  startDate: Joi.date().iso(),
  
  endDate: Joi.date().iso().when('startDate', {
    is: Joi.date().required(),
    then: Joi.date().min(Joi.ref('startDate')).messages({
      'date.min': 'End date must be after or equal to start date',
    }),
  }),
  
  page: Joi.number().integer().min(1).default(1),
  
  limit: Joi.number().integer().min(1).max(100).default(20),
});

/**
 * Validation schema for filtering exam results
 */
export const filterExamResultSchema = Joi.object({
  examId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  studentId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  page: Joi.number().integer().min(1).default(1),
  
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 