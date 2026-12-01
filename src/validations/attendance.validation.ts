import Joi from 'joi';
import { AttendanceStatus } from '../models/attendance.model';

/**
 * Validation schema for creating a single attendance record
 */
export const createAttendanceSchema = Joi.object({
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
  
  date: Joi.date().iso().required().messages({
    'date.base': 'Date must be a valid date',
    'date.format': 'Date must be in ISO format',
    'any.required': 'Date is required',
  }),
  
  status: Joi.string().required().valid(
    AttendanceStatus.PRESENT,
    AttendanceStatus.ABSENT,
    AttendanceStatus.LATE
  ).messages({
    'string.empty': 'Status is required',
    'any.only': 'Status must be one of: PRESENT, ABSENT, LATE',
    'any.required': 'Status is required',
  }),
  
  remarks: Joi.string().max(500).messages({
    'string.max': 'Remarks cannot exceed 500 characters',
  }),
});

/**
 * Validation schema for bulk attendance creation
 */
export const bulkAttendanceSchema = Joi.object({
  courseId: Joi.string().required().guid({
    version: ['uuidv4']
  }).messages({
    'string.empty': 'Course ID is required',
    'string.guid': 'Course ID must be a valid UUID',
    'any.required': 'Course ID is required',
  }),
  
  date: Joi.date().iso().required().messages({
    'date.base': 'Date must be a valid date',
    'date.format': 'Date must be in ISO format',
    'any.required': 'Date is required',
  }),
  
  entries: Joi.array().items(
    Joi.object({
      studentId: Joi.string().required().guid({
        version: ['uuidv4']
      }).messages({
        'string.empty': 'Student ID is required',
        'string.guid': 'Student ID must be a valid UUID',
        'any.required': 'Student ID is required',
      }),
      
      status: Joi.string().required().valid(
        AttendanceStatus.PRESENT,
        AttendanceStatus.ABSENT,
        AttendanceStatus.LATE
      ).messages({
        'string.empty': 'Status is required',
        'any.only': 'Status must be one of: PRESENT, ABSENT, LATE',
        'any.required': 'Status is required',
      }),
      
      remarks: Joi.string().max(500).messages({
        'string.max': 'Remarks cannot exceed 500 characters',
      }),
    })
  ).min(1).required().messages({
    'array.min': 'At least one attendance entry is required',
    'array.base': 'Entries must be an array',
    'any.required': 'Entries are required',
  }),
});

/**
 * Validation schema for filtering attendance records
 */
export const filterAttendanceSchema = Joi.object({
  studentId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  courseId: Joi.string().guid({
    version: ['uuidv4']
  }),
  
  date: Joi.date().iso(),
  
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