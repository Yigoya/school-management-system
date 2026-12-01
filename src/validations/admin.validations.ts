import Joi from 'joi';

/**
 * Validate admin create request
 * @param data Request data
 * @returns Validation result
 */
export const validateAdminCreate = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().uuid().required(),
    isSuperAdmin: Joi.boolean().default(false),
    permissions: Joi.object({
      modules: Joi.array().items(Joi.string()).default([]),
      actions: Joi.array().items(Joi.string()).default([])
    }).default({
      modules: [],
      actions: []
    })
  });

  return schema.validate(data);
};

/**
 * Validate admin update request
 * @param data Request data
 * @returns Validation result
 */
export const validateAdminUpdate = (data: any) => {
  const schema = Joi.object({
    isSuperAdmin: Joi.boolean(),
    permissions: Joi.object({
      modules: Joi.array().items(Joi.string()).required(),
      actions: Joi.array().items(Joi.string()).required()
    })
  }).min(1); // At least one field must be provided

  return schema.validate(data);
};

/**
 * Validate settings request
 * @param data Request data
 * @returns Validation result
 */
export const validateSettings = (data: any) => {
  const schema = Joi.object({
    key: Joi.string().pattern(/^[a-zA-Z0-9_]+$/).required()
      .messages({
        'string.pattern.base': 'Key must contain only alphanumeric characters and underscores'
      }),
    value: Joi.required()
  });

  return schema.validate(data);
};

/**
 * Validate academic calendar settings
 * @param data Request data
 * @returns Validation result
 */
export const validateAcademicCalendar = (data: any) => {
  const semesterSchema = Joi.object({
    name: Joi.string().required(),
    startDate: Joi.string().isoDate().required(),
    endDate: Joi.string().isoDate().required()
  });

  const schema = Joi.object({
    academicYear: Joi.object({
      current: Joi.number().integer().required(),
      startDate: Joi.string().isoDate().required(),
      endDate: Joi.string().isoDate().required(),
      semesters: Joi.array().items(semesterSchema).min(1).required()
    }).required()
  });

  return schema.validate(data);
};

/**
 * Validate grading scale settings
 * @param data Request data
 * @returns Validation result
 */
export const validateGradingScale = (data: any) => {
  const gradeRangeSchema = Joi.object({
    min: Joi.number().min(0).max(100).required(),
    max: Joi.number().min(0).max(100).required()
  });

  const schema = Joi.object({
    scale: Joi.object().pattern(
      Joi.string(),
      gradeRangeSchema
    ).required(),
    gpa: Joi.object().pattern(
      Joi.string(),
      Joi.number().min(0).max(4.0)
    ).required()
  });

  return schema.validate(data);
}; 