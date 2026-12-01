import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Staff, StaffCreate, StaffResponse } from './staff.model';

const prisma = new PrismaClient();

// Define our own StaffRole enum since it's not exported from staff.model.ts
enum StaffRole {
  TEACHER = 'TEACHER',
  STAFF = 'STAFF'
}

// Subject specialization enum
export enum SubjectArea {
  MATHEMATICS = 'MATHEMATICS',
  SCIENCE = 'SCIENCE',
  LANGUAGE_ARTS = 'LANGUAGE_ARTS',
  SOCIAL_STUDIES = 'SOCIAL_STUDIES',
  PHYSICAL_EDUCATION = 'PHYSICAL_EDUCATION',
  COMPUTER_SCIENCE = 'COMPUTER_SCIENCE',
  VOCATIONAL_TRAINING = 'VOCATIONAL_TRAINING',
  ART_AND_MUSIC = 'ART_AND_MUSIC'
}

// Teaching level enum
export enum TeachingLevel {
  PRIMARY = 'PRIMARY',
  SECONDARY = 'SECONDARY',
  COLLEGE = 'COLLEGE',
  ADULT_EDUCATION = 'ADULT_EDUCATION'
}

// Teacher creation interface
export interface TeacherCreate extends StaffCreate {
  subjectAreas: SubjectArea[];
  teachingLevels: TeachingLevel[];
  yearsOfExperience?: number;
  certifications?: string[];
  availability?: {
    daysOfWeek: string[];
    hourRanges: string[];
  };
}

// Teacher response interface
export interface TeacherResponse extends StaffResponse {
  subjectAreas: SubjectArea[];
  teachingLevels: TeachingLevel[];
  yearsOfExperience?: number;
  certifications?: string[];
  availability?: {
    daysOfWeek: string[];
    hourRanges: string[];
  };
}

// Teacher filter options
export interface TeacherFilter {
  subjectArea?: SubjectArea;
  teachingLevel?: TeachingLevel;
  minExperience?: number;
  certification?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Create a custom transaction type for type safety
type PrismaTransaction = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export class Teacher {
  /**
   * Create a new teacher record
   * @param teacherData Teacher data for creation
   * @returns Created teacher data
   */
  static async create(teacherData: TeacherCreate): Promise<TeacherResponse> {
    try {
      // First create a staff record
      const staffData: StaffCreate = {
        name: teacherData.name,
        staffId: teacherData.staffId,
        phone: teacherData.phone,
        email: teacherData.email,
        qualifications: teacherData.qualifications,
        department: teacherData.department,
        role: StaffRole.TEACHER as any, // Force role to be TEACHER, cast to any to bypass type checking
        languageProficiency: teacherData.languageProficiency,
        employmentStatus: teacherData.employmentStatus
      };
      
      const staff = await Staff.create(staffData);
      
      // Format teacher-specific fields as JSON
      const subjectAreasData = JSON.stringify(teacherData.subjectAreas);
      const teachingLevelsData = JSON.stringify(teacherData.teachingLevels);
      const certificationsData = teacherData.certifications 
        ? JSON.stringify(teacherData.certifications)
        : null;
      const availabilityData = teacherData.availability
        ? JSON.stringify(teacherData.availability)
        : null;

      // Create teacher profile in transaction
      const teacher = await prisma.$transaction(async (tx: PrismaTransaction) => {
        // Create the teacher record
        const newTeacher = await tx.teacher.create({
          data: {
            staffId: staff.id,
            subjectAreas: subjectAreasData,
            teachingLevels: teachingLevelsData,
            yearsOfExperience: teacherData.yearsOfExperience,
            certifications: certificationsData,
            availability: availabilityData
          }
        });

        // Return combined data
        return {
          ...staff,
          subjectAreas: teacherData.subjectAreas,
          teachingLevels: teacherData.teachingLevels,
          yearsOfExperience: teacherData.yearsOfExperience,
          certifications: teacherData.certifications,
          availability: teacherData.availability
        };
      });

      // Log teacher creation
      logger.info(`Teacher created: ${staff.id}`, {
        action: 'TEACHER_CREATE',
        teacherId: staff.id,
        subjectAreas: teacherData.subjectAreas
      });

      return teacher;

    } catch (error) {
      logger.error(`Teacher creation error: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find teacher by ID
   * @param id Teacher ID
   * @param includeDeleted Whether to include soft-deleted teachers
   * @returns Teacher data
   */
  static async findById(
    id: string,
    includeDeleted = false
  ): Promise<TeacherResponse | null> {
    try {
      // Find staff by ID first
      const staff = await Staff.findById(id, includeDeleted);
      
      if (!staff || staff.role !== StaffRole.TEACHER) {
        return null;
      }

      // Now find teacher-specific data
      const teacherData = await prisma.teacher.findUnique({
        where: { staffId: id }
      });

      if (!teacherData) {
        return null;
      }

      // Parse JSON strings back to objects
      const subjectAreas = JSON.parse(teacherData.subjectAreas as string);
      const teachingLevels = JSON.parse(teacherData.teachingLevels as string);
      const certifications = teacherData.certifications
        ? JSON.parse(teacherData.certifications as string)
        : undefined;
      const availability = teacherData.availability
        ? JSON.parse(teacherData.availability as string)
        : undefined;

      // Return merged data
      return {
        ...staff,
        subjectAreas,
        teachingLevels,
        yearsOfExperience: teacherData.yearsOfExperience || undefined,
        certifications,
        availability
      };
    } catch (error) {
      logger.error(`Error finding teacher by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find teachers with filtering and pagination
   * @param filter Filter criteria
   * @returns Filtered teacher list with pagination metadata
   */
  static async findAll(filter: TeacherFilter): Promise<{
    teachers: TeacherResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        subjectArea,
        teachingLevel,
        minExperience,
        certification,
        search,
        page = 1,
        limit = 20
      } = filter;

      // Build base query for staff that are teachers
      const baseStaffWhere: any = {
        deletedAt: null,
        role: StaffRole.TEACHER
      };

      // Add search filter if provided
      if (search) {
        baseStaffWhere.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { staffId: { contains: search, mode: 'insensitive' } }
        ];
      }

      // First, get all staff IDs that match our criteria
      const staffQuery = await prisma.staff.findMany({
        where: baseStaffWhere,
        select: { id: true }
      });
      
      const staffIds = staffQuery.map((s: { id: string }) => s.id);
      
      // Now build the teacher-specific query
      const teacherWhere: any = {
        staffId: { in: staffIds }
      };
      
      if (minExperience !== undefined) {
        teacherWhere.yearsOfExperience = { gte: minExperience };
      }
      
      // For subject areas and teaching levels, we need to do special handling due to JSON fields
      let filteredTeacherIds: string[] = [];
      if (subjectArea || teachingLevel || certification) {
        const allTeachers = await prisma.teacher.findMany({
          where: teacherWhere
        });
        
        filteredTeacherIds = allTeachers
          .filter((teacher: any) => {
            const hasSubjectArea = !subjectArea || JSON.parse(teacher.subjectAreas as string).includes(subjectArea);
            const hasTeachingLevel = !teachingLevel || JSON.parse(teacher.teachingLevels as string).includes(teachingLevel);
            const hasCertification = !certification || 
              (teacher.certifications && JSON.parse(teacher.certifications as string).includes(certification));
              
            return hasSubjectArea && hasTeachingLevel && hasCertification;
          })
          .map((t: { staffId: string }) => t.staffId);
          
        // If no teachers match our JSON field filters, return empty results early
        if (filteredTeacherIds.length === 0) {
          return {
            teachers: [],
            total: 0,
            page,
            limit
          };
        }
      }
      
      // Final staff where clause with filtered IDs if needed
      const finalStaffWhere = {
        ...baseStaffWhere,
        ...(filteredTeacherIds.length > 0 && { id: { in: filteredTeacherIds } })
      };
      
      // Get total count for pagination
      const total = await prisma.staff.count({ where: finalStaffWhere });

      // Fetch staff with pagination
      const staffData = await prisma.staff.findMany({
        where: finalStaffWhere,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      // For each staff member, get their teacher data
      const teacherPromises = staffData.map(async (staff: any) => {
        const teacherRecord = await prisma.teacher.findUnique({
          where: { staffId: staff.id }
        });
        
        if (!teacherRecord) {
          return null;
        }
        
        // Parse JSON fields
        const subjectAreas = JSON.parse(teacherRecord.subjectAreas as string);
        const teachingLevels = JSON.parse(teacherRecord.teachingLevels as string);
        const certifications = teacherRecord.certifications
          ? JSON.parse(teacherRecord.certifications as string)
          : undefined;
        const availability = teacherRecord.availability
          ? JSON.parse(teacherRecord.availability as string)
          : undefined;
        const qualifications = staff.qualifications
          ? JSON.parse(staff.qualifications as string)
          : undefined;
        const languageProficiency = JSON.parse(staff.languageProficiency as string);
        
        // Return combined data
        return {
          id: staff.id,
          name: staff.name,
          staffId: staff.staffId,
          phone: staff.phone,
          email: staff.email,
          qualifications,
          department: staff.department,
          role: staff.role,
          languageProficiency,
          employmentStatus: staff.employmentStatus,
          createdAt: staff.createdAt,
          updatedAt: staff.updatedAt,
          subjectAreas,
          teachingLevels,
          yearsOfExperience: teacherRecord.yearsOfExperience || undefined,
          certifications,
          availability
        };
      });
      
      const teachersData = (await Promise.all(teacherPromises)).filter(t => t !== null) as TeacherResponse[];
      
      return {
        teachers: teachersData,
        total,
        page,
        limit
      };
    } catch (error) {
      logger.error(`Error finding teachers: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update teacher information
   * @param id Teacher ID
   * @param updateData Data to update
   * @returns Updated teacher data
   */
  static async update(
    id: string,
    updateData: Partial<TeacherCreate>
  ): Promise<TeacherResponse | null> {
    try {
      // First check if this is actually a teacher
      const existingTeacher = await Teacher.findById(id);
      if (!existingTeacher) {
        return null;
      }
      
      // Separate staff fields from teacher-specific fields
      const staffUpdateData: Partial<StaffCreate> = {};
      const teacherUpdateData: any = {};
      
      // Add fields to appropriate object
      for (const key of Object.keys(updateData)) {
        const typedKey = key as keyof typeof updateData;
        if (
          typedKey === 'name' ||
          typedKey === 'staffId' ||
          typedKey === 'phone' ||
          typedKey === 'email' ||
          typedKey === 'qualifications' ||
          typedKey === 'department' ||
          typedKey === 'languageProficiency' ||
          typedKey === 'employmentStatus'
        ) {
          (staffUpdateData as any)[typedKey] = updateData[typedKey];
        } else {
          // Handle teacher-specific fields
          if (typedKey === 'subjectAreas' && updateData.subjectAreas) {
            teacherUpdateData.subjectAreas = JSON.stringify(updateData.subjectAreas);
          } else if (typedKey === 'teachingLevels' && updateData.teachingLevels) {
            teacherUpdateData.teachingLevels = JSON.stringify(updateData.teachingLevels);
          } else if (typedKey === 'certifications' && updateData.certifications) {
            teacherUpdateData.certifications = JSON.stringify(updateData.certifications);
          } else if (typedKey === 'availability' && updateData.availability) {
            teacherUpdateData.availability = JSON.stringify(updateData.availability);
          } else if (typedKey === 'yearsOfExperience') {
            teacherUpdateData.yearsOfExperience = updateData.yearsOfExperience;
          }
        }
      }
      
      // Update in transaction
      const updatedTeacher = await prisma.$transaction(async (tx: PrismaTransaction) => {
        // Update staff record if needed
        let updatedStaffData = existingTeacher;
        if (Object.keys(staffUpdateData).length > 0) {
          const updated = await Staff.update(id, staffUpdateData);
          if (!updated) {
            throw new Error('Failed to update staff record');
          }
          updatedStaffData = {
            ...updated,
            subjectAreas: existingTeacher.subjectAreas,
            teachingLevels: existingTeacher.teachingLevels,
            yearsOfExperience: existingTeacher.yearsOfExperience,
            certifications: existingTeacher.certifications,
            availability: existingTeacher.availability
          };
        }
        
        // Update teacher record if needed
        if (Object.keys(teacherUpdateData).length > 0) {
          await tx.teacher.update({
            where: { staffId: id },
            data: teacherUpdateData
          });
        }
        
        // Get fresh teacher data
        const refreshedTeacher = await Teacher.findById(id);
        if (!refreshedTeacher) {
          throw new Error('Failed to retrieve updated teacher data');
        }
        return refreshedTeacher;
      });
      
      // Log update
      logger.info(`Teacher updated: ${id}`, {
        action: 'TEACHER_UPDATE',
        teacherId: id,
        fieldsUpdated: Object.keys(updateData)
      });
      
      return updatedTeacher;
    } catch (error) {
      logger.error(`Error updating teacher: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Delete a teacher
   * @param id Teacher ID
   * @returns True if deleted, false if not found
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // First check if this is actually a teacher
      const existingTeacher = await Teacher.findById(id);
      if (!existingTeacher) {
        return false;
      }
      
      // Delete in transaction
      await prisma.$transaction(async (tx: PrismaTransaction) => {
        // Delete teacher record first
        await tx.teacher.delete({
          where: { staffId: id }
        });
        
        // Then soft-delete staff record
        await Staff.delete(id);
      });
      
      // Log deletion
      logger.info(`Teacher deleted: ${id}`, {
        action: 'TEACHER_DELETE',
        teacherId: id
      });
      
      return true;
    } catch (error) {
      logger.error(`Error deleting teacher: ${(error as Error).message}`);
      throw error;
    }
  }
} 