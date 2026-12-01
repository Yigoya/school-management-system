import Joi from 'joi';
import { ReportType, ReportLanguage, ReportStatus } from '../models/report.model';

/**
 * Validation schema for report creation
 */
export const validateReportCreation = (data: any) => {
  const schema = Joi.object({
    type: Joi.string()
      .valid(...Object.values(ReportType))
      .required()
      .messages({
        'any.required': 'Report type is required',
        'any.only': 'Invalid report type',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .default(ReportLanguage.ENGLISH)
      .messages({
        'any.only': 'Invalid report language',
      }),
    
    parameters: Joi.object()
      .required()
      .custom((value, helpers) => {
        const type = helpers.state.ancestors[0].type;
        
        // Validate parameters based on report type
        switch (type) {
          case ReportType.STUDENT_PROGRESS:
            if (!value.studentId) {
              return helpers.error('any.custom', { message: 'Student ID is required for student progress reports' });
            }
            break;
            
          case ReportType.ATTENDANCE:
            if (!value.startDate || !value.endDate) {
              return helpers.error('any.custom', { message: 'Start and end dates are required for attendance reports' });
            }
            break;
            
          case ReportType.GRADES:
            if (!value.courseId && !value.studentId) {
              return helpers.error('any.custom', { message: 'Either course ID or student ID is required for grade reports' });
            }
            break;
            
          case ReportType.INMATE:
            if (!value.inmateId) {
              return helpers.error('any.custom', { message: 'Inmate ID is required for inmate reports' });
            }
            break;
            
          default:
            return helpers.error('any.custom', { message: 'Invalid report type' });
        }
        
        return value;
      })
      .messages({
        'any.required': 'Report parameters are required',
      }),
  });

  return schema.validate(data);
};

/**
 * Validation schema for report filtering
 */
export const validateReportFilter = (data: any) => {
  const schema = Joi.object({
    type: Joi.string()
      .valid(...Object.values(ReportType))
      .messages({
        'any.only': 'Invalid report type',
      }),
    
    status: Joi.string()
      .valid(...Object.values(ReportStatus))
      .messages({
        'any.only': 'Invalid report status',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .messages({
        'any.only': 'Invalid report language',
      }),
    
    startDate: Joi.date()
      .iso()
      .messages({
        'date.base': 'Start date must be a valid date',
        'date.format': 'Start date must be in ISO format',
      }),
    
    endDate: Joi.date()
      .iso()
      .min(Joi.ref('startDate'))
      .messages({
        'date.base': 'End date must be a valid date',
        'date.format': 'End date must be in ISO format',
        'date.min': 'End date must be after start date',
      }),
    
    page: Joi.number()
      .integer()
      .min(1)
      .default(1)
      .messages({
        'number.base': 'Page must be a number',
        'number.integer': 'Page must be an integer',
        'number.min': 'Page must be greater than or equal to 1',
      }),
    
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .default(10)
      .messages({
        'number.base': 'Limit must be a number',
        'number.integer': 'Limit must be an integer',
        'number.min': 'Limit must be greater than or equal to 1',
        'number.max': 'Limit must be less than or equal to 100',
      }),
  });

  return schema.validate(data);
};

/**
 * Validation schema for student progress report
 */
export const validateStudentProgressReport = (data: any) => {
  const schema = Joi.object({
    studentId: Joi.string()
      .required()
      .messages({
        'any.required': 'Student ID is required',
        'string.base': 'Student ID must be a string',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .default(ReportLanguage.ENGLISH)
      .messages({
        'any.only': 'Invalid report language',
      }),
    
    startDate: Joi.date()
      .iso()
      .messages({
        'date.base': 'Start date must be a valid date',
        'date.format': 'Start date must be in ISO format',
      }),
    
    endDate: Joi.date()
      .iso()
      .min(Joi.ref('startDate'))
      .messages({
        'date.base': 'End date must be a valid date',
        'date.format': 'End date must be in ISO format',
        'date.min': 'End date must be after start date',
      }),
  });

  return schema.validate(data);
};

/**
 * Validation schema for attendance report
 */
export const validateAttendanceReport = (data: any) => {
  const schema = Joi.object({
    startDate: Joi.date()
      .iso()
      .required()
      .messages({
        'any.required': 'Start date is required',
        'date.base': 'Start date must be a valid date',
        'date.format': 'Start date must be in ISO format',
      }),
    
    endDate: Joi.date()
      .iso()
      .required()
      .min(Joi.ref('startDate'))
      .messages({
        'any.required': 'End date is required',
        'date.base': 'End date must be a valid date',
        'date.format': 'End date must be in ISO format',
        'date.min': 'End date must be after start date',
      }),
    
    courseId: Joi.string()
      .messages({
        'string.base': 'Course ID must be a string',
      }),
    
    studentId: Joi.string()
      .messages({
        'string.base': 'Student ID must be a string',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .default(ReportLanguage.ENGLISH)
      .messages({
        'any.only': 'Invalid report language',
      }),
  });

  return schema.validate(data);
};

/**
 * Validation schema for grades report
 */
export const validateGradesReport = (data: any) => {
  const schema = Joi.object({
    courseId: Joi.string()
      .messages({
        'string.base': 'Course ID must be a string',
      }),
    
    studentId: Joi.string()
      .messages({
        'string.base': 'Student ID must be a string',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .default(ReportLanguage.ENGLISH)
      .messages({
        'any.only': 'Invalid report language',
      }),
  })
  .or('courseId', 'studentId')
  .messages({
    'object.missing': 'Either course ID or student ID is required',
  });

  return schema.validate(data);
};

/**
 * Validation schema for inmate report
 */
export const validateInmateReport = (data: any) => {
  const schema = Joi.object({
    inmateId: Joi.string()
      .required()
      .messages({
        'any.required': 'Inmate ID is required',
        'string.base': 'Inmate ID must be a string',
      }),
    
    language: Joi.string()
      .valid(...Object.values(ReportLanguage))
      .default(ReportLanguage.ENGLISH)
      .messages({
        'any.only': 'Invalid report language',
      }),
  });

  return schema.validate(data);
}; 