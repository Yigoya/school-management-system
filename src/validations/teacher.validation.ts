import Joi from 'joi';
import { createStaffSchema, updateStaffSchema } from './staff.validation';

/**
 * Validation schema for creating a teacher
 */
export const createTeacherSchema = createStaffSchema.keys({
  // Override role to enforce TEACHER only
  role: Joi.string().valid('TEACHER').required().messages({
    'any.only': 'Role must be TEACHER',
    'any.required': 'Role is required',
  }),
  
  // Add teacher-specific fields
  subjectAreas: Joi.array().items(
    Joi.string().valid(
      'MATHEMATICS',
      'SCIENCE',
      'LANGUAGE_ARTS',
      'SOCIAL_STUDIES',
      'PHYSICAL_EDUCATION',
      'COMPUTER_SCIENCE',
      'VOCATIONAL_TRAINING',
      'ART_AND_MUSIC'
    )
  ).min(1).required().messages({
    'array.min': 'At least one subject area is required',
    'any.required': 'Subject areas are required',
  }),
  
  teachingLevels: Joi.array().items(
    Joi.string().valid(
      'PRIMARY',
      'SECONDARY',
      'COLLEGE',
      'ADULT_EDUCATION'
    )
  ).min(1).required().messages({
    'array.min': 'At least one teaching level is required',
    'any.required': 'Teaching levels are required',
  }),
  
  yearsOfExperience: Joi.number().integer().min(0).max(50),
  
  certifications: Joi.array().items(
    Joi.string().trim().min(2).max(100)
  ),
  
  availability: Joi.object({
    daysOfWeek: Joi.array().items(
      Joi.string().valid('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')
    ).min(1).required(),
    hourRanges: Joi.array().items(
      Joi.string().pattern(/^\d{2}:\d{2}-\d{2}:\d{2}$/).message('Hour range must be in format HH:MM-HH:MM')
    ).min(1).required()
  })
});

/**
 * Validation schema for updating a teacher
 */
export const updateTeacherSchema = updateStaffSchema.keys({
  // Override role to enforce TEACHER only if provided
  role: Joi.string().valid('TEACHER').messages({
    'any.only': 'Role must be TEACHER',
  }),
  
  // Add teacher-specific fields with no requirements
  subjectAreas: Joi.array().items(
    Joi.string().valid(
      'MATHEMATICS',
      'SCIENCE',
      'LANGUAGE_ARTS',
      'SOCIAL_STUDIES',
      'PHYSICAL_EDUCATION',
      'COMPUTER_SCIENCE',
      'VOCATIONAL_TRAINING',
      'ART_AND_MUSIC'
    )
  ).min(1).messages({
    'array.min': 'At least one subject area is required',
  }),
  
  teachingLevels: Joi.array().items(
    Joi.string().valid(
      'PRIMARY',
      'SECONDARY',
      'COLLEGE',
      'ADULT_EDUCATION'
    )
  ).min(1).messages({
    'array.min': 'At least one teaching level is required',
  }),
  
  yearsOfExperience: Joi.number().integer().min(0).max(50),
  
  certifications: Joi.array().items(
    Joi.string().trim().min(2).max(100)
  ),
  
  availability: Joi.object({
    daysOfWeek: Joi.array().items(
      Joi.string().valid('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')
    ).min(1).required(),
    hourRanges: Joi.array().items(
      Joi.string().pattern(/^\d{2}:\d{2}-\d{2}:\d{2}$/).message('Hour range must be in format HH:MM-HH:MM')
    ).min(1).required()
  })
});

/**
 * Validation schema for teacher filters
 */
export const filterTeacherSchema = Joi.object({
  subjectArea: Joi.string().valid(
    'MATHEMATICS',
    'SCIENCE',
    'LANGUAGE_ARTS',
    'SOCIAL_STUDIES',
    'PHYSICAL_EDUCATION',
    'COMPUTER_SCIENCE',
    'VOCATIONAL_TRAINING',
    'ART_AND_MUSIC'
  ),
  teachingLevel: Joi.string().valid(
    'PRIMARY',
    'SECONDARY',
    'COLLEGE',
    'ADULT_EDUCATION'
  ),
  minExperience: Joi.number().integer().min(0),
  certification: Joi.string().trim(),
  search: Joi.string().trim().min(1),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 