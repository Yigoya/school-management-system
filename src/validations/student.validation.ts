import Joi from 'joi';

// Date validation (must be at least 5 years old)
const minDateValidator = () => {
  const today = new Date();
  const minDate = new Date(today);
  minDate.setFullYear(today.getFullYear() - 5);
  return minDate;
};

/**
 * Validation schema for creating a student
 */
export const createStudentSchema = Joi.object({
  title: Joi.string().valid('MR', 'MS'),
  name: Joi.string().required().trim().min(2).max(100).messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be at most 100 characters',
    'any.required': 'Name is required',
  }),
  fatherName: Joi.string().required().trim().min(2).max(100).messages({
    'string.empty': 'Father name is required',
    'string.min': 'Father name must be at least 2 characters',
    'string.max': 'Father name must be at most 100 characters',
    'any.required': 'Father name is required',
  }),
  grandfatherName: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Grandfather name must be at least 2 characters',
    'string.max': 'Grandfather name must be at most 100 characters',
  }),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').required().messages({
    'any.only': 'Gender must be MALE, FEMALE, or OTHER',
    'any.required': 'Gender is required',
  }),
  motherName: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Mother name must be at least 2 characters',
    'string.max': 'Mother name must be at most 100 characters',
  }),
  dob: Joi.date().required().max(minDateValidator()).messages({
    'date.base': 'Date of birth must be a valid date',
    'date.max': 'Student must be at least 5 years old',
    'any.required': 'Date of birth is required',
  }),
  phone: Joi.string().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
    'string.pattern.base': 'Phone number is not valid',
  }),
  email: Joi.string().email().messages({
    'string.email': 'Email must be a valid email address',
  }),
  religion: Joi.string().trim().max(50),
  nationality: Joi.string().trim().max(50),
  region: Joi.string().trim().max(100),
  zone: Joi.string().trim().max(100),
  district: Joi.string().trim().max(100),
  place: Joi.string().trim().max(100),
  registrationDate: Joi.date().default(Date.now),
  eduStartDate: Joi.date(),
  eduEndDate: Joi.date().greater(Joi.ref('eduStartDate')).messages({
    'date.greater': 'Education end date must be after education start date',
  }),
  eduDuration: Joi.string().trim().max(50),
  institution: Joi.string().trim().max(100),
  academicYear: Joi.string().trim().max(20),
  eduType: Joi.string().valid('PRIMARY', 'SECONDARY', 'COLLEGE').required().messages({
    'any.only': 'Education type must be PRIMARY, SECONDARY, or COLLEGE',
    'any.required': 'Education type is required',
  }),
  prevEdu: Joi.string().trim().max(100),
  prevInstitution: Joi.string().trim().max(100),
  department: Joi.string().trim().max(100),
  batchNumber: Joi.string().trim().max(50),
  inmateStatus: Joi.boolean().required().messages({
    'any.required': 'Inmate status is required',
  }),
  sentenceDuration: Joi.string().trim().max(50).when('inmateStatus', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }).messages({
    'any.required': 'Sentence duration is required for inmates',
  }),
  crimeType: Joi.string().trim().max(100).when('inmateStatus', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }).messages({
    'any.required': 'Crime type is required for inmates',
  }),
  currentStatus: Joi.string().valid('ACTIVE', 'PAROLE', 'RELEASED').required().messages({
    'any.only': 'Current status must be ACTIVE, PAROLE, or RELEASED',
    'any.required': 'Current status is required',
  }),
  residingZone: Joi.string().trim().max(100).when('inmateStatus', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }).messages({
    'any.required': 'Residing zone is required for inmates',
  }),
  imprisonmentStartDate: Joi.date().when('inmateStatus', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }).messages({
    'any.required': 'Imprisonment start date is required for inmates',
  }),
  imprisonmentEndDateParole: Joi.date().greater(Joi.ref('imprisonmentStartDate')).messages({
    'date.greater': 'Imprisonment end date (parole) must be after imprisonment start date',
  }),
  imprisonmentEndDateNoParole: Joi.date().greater(Joi.ref('imprisonmentStartDate')).messages({
    'date.greater': 'Imprisonment end date (no parole) must be after imprisonment start date',
  }),
  language: Joi.string().valid('AMHARIC', 'ENGLISH', 'AFAN_OROMO').required().messages({
    'any.only': 'Language must be AMHARIC, ENGLISH, or AFAN_OROMO',
    'any.required': 'Language is required',
  }),
  specialSupport: Joi.string().trim().max(200),
  emergencyContact: Joi.object({
    name: Joi.string().required().trim().min(2).max(100).messages({
      'string.empty': 'Emergency contact name is required',
      'string.min': 'Emergency contact name must be at least 2 characters',
      'string.max': 'Emergency contact name must be at most 100 characters',
      'any.required': 'Emergency contact name is required',
    }),
    relationship: Joi.string().required().trim().max(50).messages({
      'string.empty': 'Emergency contact relationship is required',
      'any.required': 'Emergency contact relationship is required',
    }),
    phone: Joi.string().required().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
      'string.empty': 'Emergency contact phone is required',
      'string.pattern.base': 'Emergency contact phone number is not valid',
      'any.required': 'Emergency contact phone is required',
    }),
  }),
});

/**
 * Validation schema for updating a student
 */
export const updateStudentSchema = Joi.object({
  title: Joi.string().valid('MR', 'MS'),
  name: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be at most 100 characters',
  }),
  fatherName: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Father name must be at least 2 characters',
    'string.max': 'Father name must be at most 100 characters',
  }),
  grandfatherName: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Grandfather name must be at least 2 characters',
    'string.max': 'Grandfather name must be at most 100 characters',
  }),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').messages({
    'any.only': 'Gender must be MALE, FEMALE, or OTHER',
  }),
  motherName: Joi.string().trim().min(2).max(100).messages({
    'string.min': 'Mother name must be at least 2 characters',
    'string.max': 'Mother name must be at most 100 characters',
  }),
  dob: Joi.date().max(minDateValidator()).messages({
    'date.base': 'Date of birth must be a valid date',
    'date.max': 'Student must be at least 5 years old',
  }),
  phone: Joi.string().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
    'string.pattern.base': 'Phone number is not valid',
  }),
  email: Joi.string().email().messages({
    'string.email': 'Email must be a valid email address',
  }),
  religion: Joi.string().trim().max(50),
  nationality: Joi.string().trim().max(50),
  region: Joi.string().trim().max(100),
  zone: Joi.string().trim().max(100),
  district: Joi.string().trim().max(100),
  place: Joi.string().trim().max(100),
  registrationDate: Joi.date(),
  eduStartDate: Joi.date(),
  eduEndDate: Joi.date().greater(Joi.ref('eduStartDate')).messages({
    'date.greater': 'Education end date must be after education start date',
  }),
  eduDuration: Joi.string().trim().max(50),
  institution: Joi.string().trim().max(100),
  academicYear: Joi.string().trim().max(20),
  eduType: Joi.string().valid('PRIMARY', 'SECONDARY', 'COLLEGE').messages({
    'any.only': 'Education type must be PRIMARY, SECONDARY, or COLLEGE',
  }),
  prevEdu: Joi.string().trim().max(100),
  prevInstitution: Joi.string().trim().max(100),
  department: Joi.string().trim().max(100),
  batchNumber: Joi.string().trim().max(50),
  inmateStatus: Joi.boolean(),
  sentenceDuration: Joi.string().trim().max(50),
  crimeType: Joi.string().trim().max(100),
  currentStatus: Joi.string().valid('ACTIVE', 'PAROLE', 'RELEASED').messages({
    'any.only': 'Current status must be ACTIVE, PAROLE, or RELEASED',
  }),
  residingZone: Joi.string().trim().max(100),
  imprisonmentStartDate: Joi.date(),
  imprisonmentEndDateParole: Joi.date().greater(Joi.ref('imprisonmentStartDate')).messages({
    'date.greater': 'Imprisonment end date (parole) must be after imprisonment start date',
  }),
  imprisonmentEndDateNoParole: Joi.date().greater(Joi.ref('imprisonmentStartDate')).messages({
    'date.greater': 'Imprisonment end date (no parole) must be after imprisonment start date',
  }),
  language: Joi.string().valid('AMHARIC', 'ENGLISH', 'AFAN_OROMO').messages({
    'any.only': 'Language must be AMHARIC, ENGLISH, or AFAN_OROMO',
  }),
  specialSupport: Joi.string().trim().max(200),
  emergencyContact: Joi.object({
    name: Joi.string().trim().min(2).max(100).messages({
      'string.min': 'Emergency contact name must be at least 2 characters',
      'string.max': 'Emergency contact name must be at most 100 characters',
    }),
    relationship: Joi.string().trim().max(50),
    phone: Joi.string().pattern(/^(\+\d{1,3})?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/).messages({
      'string.pattern.base': 'Emergency contact phone number is not valid',
    }),
  }),
}).min(1).messages({
  'object.min': 'At least one field is required for update',
});

/**
 * Validation schema for student filters
 */
export const filterStudentSchema = Joi.object({
  eduType: Joi.string().valid('PRIMARY', 'SECONDARY', 'COLLEGE'),
  academicYear: Joi.string().trim(),
  batchNumber: Joi.string().trim(),
  currentStatus: Joi.string().valid('ACTIVE', 'PAROLE', 'RELEASED'),
  language: Joi.string().valid('AMHARIC', 'ENGLISH', 'AFAN_OROMO'),
  search: Joi.string().trim().min(1),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}); 