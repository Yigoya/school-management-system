import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { prisma } from '../config/database';

// Define the role and employment status enums
enum StaffRole {
  TEACHER = 'TEACHER',
  STAFF = 'STAFF'
}

enum EmploymentStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

enum Language {
  AMHARIC = 'AMHARIC',
  ENGLISH = 'ENGLISH',
  AFAN_OROMO = 'AFAN_OROMO'
}

// Qualification interface
interface Qualification {
  degree: string;
  institution: string;
  year: number;
}

// Staff creation interface
export interface StaffCreate {
  name: string;
  staffId: string;
  phone?: string;
  email: string;
  qualifications?: Qualification[];
  department?: string;
  role: StaffRole;
  languageProficiency: Language[];
  employmentStatus: EmploymentStatus;
}

// Staff response interface
export interface StaffResponse {
  id: string;
  name: string;
  staffId: string;
  phone?: string;
  email: string;
  qualifications?: Qualification[];
  department?: string;
  role: StaffRole;
  languageProficiency: Language[];
  employmentStatus: EmploymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Staff filter options
export interface StaffFilter {
  role?: StaffRole;
  department?: string;
  employmentStatus?: EmploymentStatus;
  search?: string;
  page?: number;
  limit?: number;
}

// Create a custom transaction type for type safety
type PrismaTransaction = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export class Staff {
  /**
   * Create a new staff record
   * @param staffData Staff data for creation
   * @returns Created staff data
   */
  static async create(staffData: StaffCreate): Promise<StaffResponse> {
    try {
      // Check if staffId is unique (check in teacher table)
      const existingStaffId = await prisma.teacher.findFirst({
        where: {
          employeeId: staffData.staffId,
          user: {
            isActive: true
          }
        },
      });

      if (existingStaffId) {
        throw new Error('Staff ID already in use');
      }

      // Check if email is unique (check in user table)
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: staffData.email,
          isActive: true
        },
      });

      if (existingEmail) {
        throw new Error('Email already in use');
      }

      // Generate UUIDs
      const userId = uuidv4();
      const teacherId = uuidv4();
      
      // Format qualifications as JSON string
      const qualificationsData = staffData.qualifications 
        ? JSON.stringify(staffData.qualifications as unknown as Record<string, any>) 
        : null;

      // Format language proficiency as JSON string
      const languageProficiencyData = JSON.stringify(staffData.languageProficiency as unknown as string[]);

      // Create staff in transaction
      const staff = await prisma.$transaction(async (tx) => {
        // Create the user record first
        const user = await tx.user.create({
          data: {
            id: userId,
            email: staffData.email,
            password: 'placeholder-to-be-set', // This should be properly handled
            role: 'TEACHER',
            preferredLanguage: 'ENGLISH',
            profile: {
              create: {
                id: uuidv4(),
                firstName: staffData.name.split(' ')[0],
                lastName: staffData.name.split(' ').slice(1).join(' '),
                phone: staffData.phone,
                gender: 'OTHER', // Default value
              }
            }
          },
        });

        // Create the teacher record
        const newTeacher = await tx.teacher.create({
          data: {
            id: teacherId,
            employeeId: staffData.staffId,
            specialization: staffData.department || 'General',
            qualification: qualificationsData || 'Not specified',
            userId: user.id,
            joiningDate: new Date(),
          },
        });

        return {
          id: newTeacher.id,
          name: staffData.name,
          staffId: newTeacher.employeeId,
          phone: staffData.phone,
          email: user.email,
          qualifications: staffData.qualifications,
          department: staffData.department,
          role: staffData.role,
          languageProficiency: staffData.languageProficiency,
          employmentStatus: staffData.employmentStatus,
          createdAt: newTeacher.createdAt,
          updatedAt: newTeacher.updatedAt,
        };
      });

      // Log staff creation
      logger.info(`Staff created: ${staff.id}`, {
        action: 'STAFF_CREATE',
        staffId: staff.id,
        role: staff.role,
        employmentStatus: staff.employmentStatus,
      });

      // Parse JSON strings back to objects
      const qualifications = staff.qualifications
        ? JSON.parse(staff.qualifications as string)
        : undefined;

      const languageProficiency = JSON.parse(staff.languageProficiency as string);

      // Return staff data
      return {
        id: staff.id,
        name: staff.name,
        staffId: staff.staffId,
        phone: staff.phone,
        email: staff.email,
        qualifications,
        department: staff.department,
        role: staff.role as StaffRole,
        languageProficiency,
        employmentStatus: staff.employmentStatus as EmploymentStatus,
        createdAt: staff.createdAt,
        updatedAt: staff.updatedAt,
      };
    } catch (error) {
      logger.error(`Staff creation error: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find staff by ID
   * @param id Staff ID
   * @param includeDeleted Whether to include soft-deleted staff
   * @returns Staff data
   */
  static async findById(
    id: string,
    includeDeleted = false
  ): Promise<StaffResponse | null> {
    try {
      // Find staff by ID (teacher in this case)
      const teacher = await prisma.teacher.findFirst({
        where: {
          id,
          user: {
            isActive: includeDeleted ? undefined : true
          }
        },
        include: {
          user: {
            include: {
              profile: true
            }
          }
        }
      });

      if (!teacher) {
        return null;
      }

      // Get qualification data if available
      const qualifications = teacher.qualification 
        ? JSON.parse(teacher.qualification as string) 
        : undefined;

      // Return staff data mapped from teacher
      return {
        id: teacher.id,
        name: `${teacher.user.profile?.firstName || ''} ${teacher.user.profile?.lastName || ''}`.trim(),
        staffId: teacher.employeeId,
        phone: teacher.user.profile?.phone || undefined,
        email: teacher.user.email,
        qualifications,
        department: teacher.specialization,
        role: 'TEACHER' as StaffRole,
        languageProficiency: [Language.ENGLISH], // Default
        employmentStatus: 'ACTIVE' as EmploymentStatus, // Using active from user.isActive
        createdAt: teacher.createdAt,
        updatedAt: teacher.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding staff by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find staff with filtering and pagination
   * @param filter Filter criteria
   * @returns Filtered staff list with pagination metadata
   */
  static async findAll(filter: StaffFilter): Promise<{
    staff: StaffResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        department,
        search,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        user: {
          isActive: true
        }
      };

      // Map department to specialization
      if (department) {
        where.specialization = { contains: department, mode: 'insensitive' };
      }

      // Add search filter if provided
      if (search) {
        where.OR = [
          { employeeId: { contains: search, mode: 'insensitive' } },
          { specialization: { contains: search, mode: 'insensitive' } },
          { 
            user: {
              OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { 
                  profile: {
                    OR: [
                      { firstName: { contains: search, mode: 'insensitive' } },
                      { lastName: { contains: search, mode: 'insensitive' } }
                    ]
                  }
                }
              ]
            }
          }
        ];
      }

      // Get total count for pagination
      const total = await prisma.teacher.count({ where });

      // Fetch teachers with pagination
      const teacherData = await prisma.teacher.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          user: {
            include: {
              profile: true
            }
          }
        }
      });

      // Format staff data for response
      const staffList: StaffResponse[] = teacherData.map((teacher: any) => {
        // Construct full name from profile
        const firstName = teacher.user.profile?.firstName || '';
        const lastName = teacher.user.profile?.lastName || '';
        const fullName = `${firstName} ${lastName}`.trim();

        // Get qualification data if available
        const qualifications = teacher.qualification 
          ? JSON.parse(teacher.qualification as string) 
          : undefined;

        return {
          id: teacher.id,
          name: fullName,
          staffId: teacher.employeeId,
          phone: teacher.user.profile?.phone || undefined,
          email: teacher.user.email,
          qualifications,
          department: teacher.specialization,
          role: 'TEACHER' as StaffRole,
          languageProficiency: [Language.ENGLISH],
          employmentStatus: EmploymentStatus.ACTIVE,
          createdAt: teacher.createdAt,
          updatedAt: teacher.updatedAt,
        };
      });

      return {
        staff: staffList,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding staff: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update staff information
   * @param id Staff ID
   * @param updateData Data to update
   * @returns Updated staff data
   */
  static async update(
    id: string,
    updateData: Partial<StaffCreate>
  ): Promise<StaffResponse | null> {
    try {
      // Find existing teacher
      const existingTeacher = await prisma.teacher.findFirst({
        where: {
          id,
          user: {
            isActive: true
          }
        },
        include: {
          user: {
            include: {
              profile: true
            }
          }
        }
      });

      if (!existingTeacher) {
        return null;
      }

      // Check staffId uniqueness if updating
      if (updateData.staffId && updateData.staffId !== existingTeacher.employeeId) {
        const existingStaffId = await prisma.teacher.findFirst({
          where: {
            employeeId: updateData.staffId,
            id: { not: id },
            user: {
              isActive: true
            }
          },
        });

        if (existingStaffId) {
          throw new Error('Staff ID already in use');
        }
      }

      // Check email uniqueness if updating
      if (updateData.email && updateData.email !== existingTeacher.user.email) {
        const existingEmail = await prisma.user.findFirst({
          where: {
            email: updateData.email,
            id: { not: existingTeacher.userId },
            isActive: true
          },
        });

        if (existingEmail) {
          throw new Error('Email already in use');
        }
      }

      // Log changes for audit
      const changes: Record<string, { from: any; to: any }> = {};
      
      // Prepare update data
      const teacherUpdateData: any = {};
      if (updateData.staffId) {
        teacherUpdateData.employeeId = updateData.staffId;
        changes['staffId'] = { from: existingTeacher.employeeId, to: updateData.staffId };
      }
      
      if (updateData.department) {
        teacherUpdateData.specialization = updateData.department;
        changes['department'] = { from: existingTeacher.specialization, to: updateData.department };
      }
      
      if (updateData.qualifications) {
        teacherUpdateData.qualification = JSON.stringify(updateData.qualifications);
        changes['qualifications'] = { 
          from: existingTeacher.qualification ? 'JSON_DATA' : null, 
          to: 'JSON_DATA_UPDATED'
        };
      }

      // User data updates
      const userUpdateData: any = {};
      if (updateData.email) {
        userUpdateData.email = updateData.email;
        changes['email'] = { from: existingTeacher.user.email, to: updateData.email };
      }

      // Profile data updates
      const profileUpdateData: any = {};
      if (updateData.phone && existingTeacher.user.profile) {
        profileUpdateData.phone = updateData.phone;
        changes['phone'] = { from: existingTeacher.user.profile.phone, to: updateData.phone };
      }
      
      if (updateData.name && existingTeacher.user.profile) {
        const nameParts = updateData.name.split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
        
        if (firstName !== existingTeacher.user.profile.firstName) {
          profileUpdateData.firstName = firstName;
          changes['firstName'] = { from: existingTeacher.user.profile.firstName, to: firstName };
        }
        
        if (lastName !== existingTeacher.user.profile.lastName) {
          profileUpdateData.lastName = lastName;
          changes['lastName'] = { from: existingTeacher.user.profile.lastName, to: lastName };
        }
      }

      // Update teacher and related data in transaction
      const updatedTeacher = await prisma.$transaction(async (tx) => {
        // Update teacher data if needed
        let teacher = existingTeacher;
        if (Object.keys(teacherUpdateData).length > 0) {
          teacher = await tx.teacher.update({
            where: { id },
            data: teacherUpdateData,
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          });
        }
        
        // Update user data if needed
        if (Object.keys(userUpdateData).length > 0) {
          await tx.user.update({
            where: { id: existingTeacher.userId },
            data: userUpdateData,
          });
        }
        
        // Update profile data if needed
        if (Object.keys(profileUpdateData).length > 0 && existingTeacher.user.profile) {
          await tx.profile.update({
            where: { userId: existingTeacher.userId },
            data: profileUpdateData,
          });
        }
        
        // Re-fetch updated teacher with all relations
        const updatedTeacher = await tx.teacher.findUnique({
          where: { id },
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        });
        
        return updatedTeacher;
      });

      if (!updatedTeacher) {
        // Handle unexpected case where teacher is not found after update
        return null;
      }

      // Log staff update
      logger.info(`Staff updated: ${id}`, {
        action: 'STAFF_UPDATE',
        staffId: id,
        changes: JSON.stringify(changes),
      });

      // Prepare staff response
      const firstName = updatedTeacher.user.profile?.firstName || '';
      const lastName = updatedTeacher.user.profile?.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      
      const qualifications = updatedTeacher.qualification 
        ? JSON.parse(updatedTeacher.qualification as string) 
        : undefined;

      // Return updated staff data
      return {
        id: updatedTeacher.id,
        name: fullName,
        staffId: updatedTeacher.employeeId,
        phone: updatedTeacher.user.profile?.phone || undefined,
        email: updatedTeacher.user.email,
        qualifications,
        department: updatedTeacher.specialization,
        role: 'TEACHER' as StaffRole,
        languageProficiency: [Language.ENGLISH],
        employmentStatus: EmploymentStatus.ACTIVE,
        createdAt: updatedTeacher.createdAt,
        updatedAt: updatedTeacher.updatedAt,
      };
    } catch (error) {
      logger.error(`Error updating staff: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Soft delete a staff
   * @param id Staff ID
   * @returns True if deleted, false if not found
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Find existing teacher
      const existingTeacher = await prisma.teacher.findFirst({
        where: {
          id,
          user: {
            isActive: true
          }
        },
        include: {
          user: true
        }
      });

      if (!existingTeacher) {
        return false;
      }

      // Soft delete by setting isActive to false on the user
      await prisma.user.update({
        where: { id: existingTeacher.userId },
        data: {
          isActive: false,
        },
      });

      // Log staff deletion
      logger.info(`Staff deleted: ${id}`, {
        action: 'STAFF_DELETE',
        staffId: id,
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting staff: ${(error as Error).message}`);
      throw error;
    }
  }
} 