import Joi from 'joi';

/**
 * Validation schema for creating a staff
 */
export const createStaffSchema = Joi.object({
  name: Joi.string().required().trim().min(2).max(100).messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be at most 100 characters',
    'any.required': 'Name is required',
  }),
  staffId: Joi.string().required().trim().min(3).max(20).messages({
    'string.empty': 'Staff ID is required',
    'string.min': 'Staff ID must be at least 3 characters',
    'string.max': 'Staff ID must be at most 20 characters',
    'any.required': 'Staff ID is required',
  }),
  phone: Joi.string().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
    'string.pattern.base': 'Phone number is not valid',
  }),
  email: Joi.string().required().email().messages({
    'string.empty': 'Email is required',
    'string.email': 'Email must be a valid email address',
    'any.required': 'Email is required',
  }),
  qualifications: Joi.array().items(
    Joi.object({
      degree: Joi.string().required().trim().messages({
        'string.empty': 'Degree is required',
        'any.required': 'Degree is required',
      }),
      institution: Joi.string().required().trim().messages({
        'string.empty': 'Institution is required',
        'any.required': 'Institution is required',
      }),
      year: Joi.number().integer().min(1950).max(new Date().getFullYear()).required().messages({
        'number.base': 'Year must be a number',
        'number.min': 'Year must be at least 1950',
        'number.max': `Year must not be greater than ${new Date().getFullYear()}`,
        'any.required': 'Year is required',
      }),
    })
  ),
  department: Joi.string().trim().max(100),
  role: Joi.string().valid('TEACHER', 'STAFF').required().messages({
    'any.only': 'Role must be TEACHER or STAFF',
    'any.required': 'Role is required',
  }),
  languageProficiency: Joi.array().items(
    Joi.string().valid('AMHARIC', 'ENGLISH', 'AFAN_OROMO')
  ).min(1).required().messages({
    'array.min': 'At least one language is required',
    'any.required': 'Language proficiency is required',
  }),
  employmentStatus: Joi.string().valid('ACTIVE', 'INACTIVE').required().messages({
    'any.only': 'Employment status must be ACTIVE or INACTIVE',
    'any.required': 'Employment status is required',
  }),
});

/**
 * Validation schema for updating a staff
 */
export const updateStaffSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be at most 100 characters',
  }),
  staffId: Joi.string().trim().min(3).max(20).messages({
    'string.min': 'Staff ID must be at least 3 characters',
    'string.max': 'Staff ID must be at most 20 characters',
  }),
  phone: Joi.string().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
    'string.pattern.base': 'Phone number is not valid',
  }),
  email: Joi.string().email().messages({
    'string.email': 'Email must be a valid email address',
  }),
  qualifications: Joi.array().items(
    Joi.object({
      degree: Joi.string().required().trim().messages({
        'string.empty': 'Degree is required',
        'any.required': 'Degree is required',
      }),
      institution: Joi.string().required().trim().messages({
        'string.empty': 'Institution is required',
        'any.required': 'Institution is required',
      }),
      year: Joi.number().integer().min(1950).max(new Date().getFullYear()).required().messages({
        'number.base': 'Year must be a number',
        'number.min': 'Year must be at least 1950',
        'number.max': `Year must not be greater than ${new Date().getFullYear()}`,
        'any.required': 'Year is required',
      }),
    })
  ),
  department: Joi.string().trim().max(100),
  role: Joi.string().valid('TEACHER', 'STAFF').messages({
    'any.only': 'Role must be TEACHER or STAFF',
  }),
  languageProficiency: Joi.array().items(
    Joi.string().valid('AMHARIC', 'ENGLISH', 'AFAN_OROMO')
  ).min(1).messages({
    'array.min': 'At least one language is required',
  }),
  employmentStatus: Joi.string().valid('ACTIVE', 'INACTIVE').messages({
    'any.only': 'Employment status must be ACTIVE or INACTIVE',
  }),
}).min(1).messages({
  'object.min': 'At least one field is required for update',
});

/**
 * Validation schema for staff filters
 */
export const filterStaffSchema = Joi.object({
  role: Joi.string().valid('TEACHER', 'STAFF'),
  department: Joi.string().trim(),
  employmentStatus: Joi.string().valid('ACTIVE', 'INACTIVE'),
  search: Joi.string().trim().min(1),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 