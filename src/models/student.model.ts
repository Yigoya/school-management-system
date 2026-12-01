import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { encrypt, decrypt } from '../utils/crypto';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Define enums to match Prisma schema
enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

enum Title {
  MR = 'MR',
  MS = 'MS'
}

enum EduType {
  PRIMARY = 'PRIMARY',  // 1-8
  SECONDARY = 'SECONDARY',  // 9-12
  COLLEGE = 'COLLEGE'
}

enum CurrentStatus {
  ACTIVE = 'ACTIVE',
  PAROLE = 'PAROLE',
  RELEASED = 'RELEASED'
}

enum Language {
  AMHARIC = 'AMHARIC',
  ENGLISH = 'ENGLISH',
  AFAN_OROMO = 'AFAN_OROMO'
}

// Student data interface for creation
export interface StudentCreate {
  title?: Title;
  name: string;
  fatherName: string;
  grandfatherName?: string;
  gender: Gender;
  motherName?: string;
  dob: Date;
  phone?: string;
  email?: string;
  religion?: string;
  nationality?: string;
  region?: string;
  zone?: string;
  district?: string;
  place?: string;
  registrationDate?: Date;
  eduStartDate?: Date;
  eduEndDate?: Date;
  eduDuration?: string;
  institution?: string;
  academicYear?: string;
  eduType: EduType;
  prevEdu?: string;
  prevInstitution?: string;
  department?: string;
  photoPath?: string;
  batchNumber?: string;
  inmateStatus: boolean;
  sentenceDuration?: string;
  crimeType?: string;
  currentStatus: CurrentStatus;
  residingZone?: string;
  imprisonmentStartDate?: Date;
  imprisonmentEndDateParole?: Date;
  imprisonmentEndDateNoParole?: Date;
  language: Language;
  specialSupport?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
}

// Student data interface for response (without sensitive info)
export interface StudentResponse {
  id: string;
  title?: Title;
  name: string;
  fatherName: string;
  grandfatherName?: string;
  gender: Gender;
  motherName?: string;
  dob: Date;
  age?: number;
  phone?: string;
  email?: string;
  religion?: string;
  nationality?: string;
  region?: string;
  zone?: string;
  district?: string;
  place?: string;
  registrationDate?: Date;
  eduStartDate?: Date;
  eduEndDate?: Date;
  eduDuration?: string;
  institution?: string;
  academicYear?: string;
  eduType: EduType;
  prevEdu?: string;
  prevInstitution?: string;
  department?: string;
  photoPath?: string;
  batchNumber?: string;
  inmateStatus: boolean;
  sentenceDuration?: string;
  currentStatus: CurrentStatus;
  residingZone?: string;
  imprisonmentStartDate?: Date;
  imprisonmentEndDateParole?: Date;
  imprisonmentEndDateNoParole?: Date;
  language: Language;
  specialSupport?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Interface with criminal information included (Admin only)
export interface StudentAdminResponse extends StudentResponse {
  crimeType?: string;
}

// Student filter options
export interface StudentFilter {
  eduType?: EduType;
  academicYear?: string;
  batchNumber?: string;
  currentStatus?: CurrentStatus;
  language?: Language;
  page?: number;
  limit?: number;
  search?: string;
}

// Create a custom transaction type for type safety
type PrismaTransaction = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

// Define the student database type to match the schema
interface StudentRecord {
  id: string;
  title: string | null;
  name: string;
  fatherName: string;
  grandfatherName: string | null;
  gender: string;
  motherName: string | null;
  dob: Date;
  phone: string | null;
  email: string | null;
  religion: string | null;
  nationality: string | null;
  region: string | null;
  zone: string | null;
  district: string | null;
  place: string | null;
  registrationDate: Date;
  eduStartDate: Date | null;
  eduEndDate: Date | null;
  eduDuration: string | null;
  institution: string | null;
  academicYear: string | null;
  eduType: string;
  prevEdu: string | null;
  prevInstitution: string | null;
  department: string | null;
  photoPath: string | null;
  batchNumber: string | null;
  inmateStatus: boolean;
  sentenceDuration: string | null;
  encryptedCrimeType: string | null;
  currentStatus: string;
  residingZone: string | null;
  imprisonmentStartDate: Date | null;
  imprisonmentEndDateParole: Date | null;
  imprisonmentEndDateNoParole: Date | null;
  language: string;
  specialSupport: string | null;
  emergencyContact: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class Student {
  /**
   * Calculate age from date of birth
   * @param dob Date of birth
   * @returns Age in years
   */
  private static calculateAge(dob: Date): number {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Create a new student record
   * @param studentData Student data for creation
   * @returns Created student data
   */
  static async create(studentData: StudentCreate): Promise<StudentResponse> {
    try {
      // Check if email is unique if provided
      if (studentData.email) {
        const existingStudent = await prisma.student.findFirst({
          where: {
            userId: {
              user: {
                email: studentData.email
              }
            }
          }
        });

        if (existingStudent) {
          throw new Error('Email already in use');
        }
      }

      // Generate UUID
      const studentId = uuidv4();
      
      // Encrypt sensitive data
      let encryptedCrimeType = null;
      if (studentData.crimeType) {
        encryptedCrimeType = encrypt(studentData.crimeType);
      }

      // Format emergency contact as JSON string
      const emergencyContactData = studentData.emergencyContact 
        ? JSON.stringify(studentData.emergencyContact) 
        : null;

      // Create user in transaction
      const student = await prisma.$transaction(async (tx: PrismaTransaction) => {
        // Create the student record
        const newStudent = await tx.student.create({
          data: {
            id: studentId,
            title: studentData.title,
            name: studentData.name,
            fatherName: studentData.fatherName,
            grandfatherName: studentData.grandfatherName,
            gender: studentData.gender,
            motherName: studentData.motherName,
            dob: studentData.dob,
            phone: studentData.phone,
            email: studentData.email,
            religion: studentData.religion,
            nationality: studentData.nationality,
            region: studentData.region,
            zone: studentData.zone,
            district: studentData.district,
            place: studentData.place,
            registrationDate: studentData.registrationDate || new Date(),
            eduStartDate: studentData.eduStartDate,
            eduEndDate: studentData.eduEndDate,
            eduDuration: studentData.eduDuration,
            institution: studentData.institution,
            academicYear: studentData.academicYear,
            eduType: studentData.eduType,
            prevEdu: studentData.prevEdu,
            prevInstitution: studentData.prevInstitution,
            department: studentData.department,
            photoPath: studentData.photoPath,
            batchNumber: studentData.batchNumber,
            inmateStatus: studentData.inmateStatus,
            sentenceDuration: studentData.sentenceDuration,
            encryptedCrimeType: encryptedCrimeType,
            currentStatus: studentData.currentStatus,
            residingZone: studentData.residingZone,
            imprisonmentStartDate: studentData.imprisonmentStartDate,
            imprisonmentEndDateParole: studentData.imprisonmentEndDateParole,
            imprisonmentEndDateNoParole: studentData.imprisonmentEndDateNoParole,
            language: studentData.language,
            specialSupport: studentData.specialSupport,
            emergencyContact: emergencyContactData,
          },
        });

        return newStudent;
      });

      // Log student creation
      logger.info(`Student created: ${student.id}`, {
        action: 'STUDENT_CREATE',
        studentId: student.id,
        eduType: student.eduType,
        inmateStatus: student.inmateStatus,
      });

      // Format emergency contact from JSON string back to object
      const emergencyContact = student.emergencyContact
        ? JSON.parse(student.emergencyContact as string)
        : undefined;

      // Return student without sensitive data
      return {
        id: student.id,
        title: student.title as Title,
        name: student.name,
        fatherName: student.fatherName,
        grandfatherName: student.grandfatherName,
        gender: student.gender as Gender,
        motherName: student.motherName,
        dob: student.dob,
        age: this.calculateAge(student.dob),
        phone: student.phone,
        email: student.email,
        religion: student.religion,
        nationality: student.nationality,
        region: student.region,
        zone: student.zone,
        district: student.district,
        place: student.place,
        registrationDate: student.registrationDate,
        eduStartDate: student.eduStartDate,
        eduEndDate: student.eduEndDate,
        eduDuration: student.eduDuration,
        institution: student.institution,
        academicYear: student.academicYear,
        eduType: student.eduType as EduType,
        prevEdu: student.prevEdu,
        prevInstitution: student.prevInstitution,
        department: student.department,
        photoPath: student.photoPath,
        batchNumber: student.batchNumber,
        inmateStatus: student.inmateStatus,
        sentenceDuration: student.sentenceDuration,
        currentStatus: student.currentStatus as CurrentStatus,
        residingZone: student.residingZone,
        imprisonmentStartDate: student.imprisonmentStartDate,
        imprisonmentEndDateParole: student.imprisonmentEndDateParole,
        imprisonmentEndDateNoParole: student.imprisonmentEndDateNoParole,
        language: student.language as Language,
        specialSupport: student.specialSupport,
        emergencyContact,
        createdAt: student.createdAt,
        updatedAt: student.updatedAt,
      };
    } catch (error) {
      logger.error(`Student creation error: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find student by ID
   * @param id Student ID
   * @param includeDeleted Whether to include soft-deleted students
   * @param isAdmin Whether the requester has admin privileges
   * @returns Student data with or without sensitive information
   */
  static async findById(
    id: string,
    includeDeleted = false,
    isAdmin = false
  ): Promise<StudentResponse | StudentAdminResponse | null> {
    try {
      // Find student by ID
      const student = await prisma.student.findFirst({
        where: {
          id,
          ...(includeDeleted ? {} : { deletedAt: null }),
        },
      });

      if (!student) {
        return null;
      }

      // Format emergency contact from JSON string back to object
      const emergencyContact = student.emergencyContact
        ? JSON.parse(student.emergencyContact as string)
        : undefined;

      // Base student data without sensitive information
      const studentData: StudentResponse = {
        id: student.id,
        title: student.title as Title,
        name: student.name,
        fatherName: student.fatherName,
        grandfatherName: student.grandfatherName,
        gender: student.gender as Gender,
        motherName: student.motherName,
        dob: student.dob,
        age: this.calculateAge(student.dob),
        phone: student.phone,
        email: student.email,
        religion: student.religion,
        nationality: student.nationality,
        region: student.region,
        zone: student.zone,
        district: student.district,
        place: student.place,
        registrationDate: student.registrationDate,
        eduStartDate: student.eduStartDate,
        eduEndDate: student.eduEndDate,
        eduDuration: student.eduDuration,
        institution: student.institution,
        academicYear: student.academicYear,
        eduType: student.eduType as EduType,
        prevEdu: student.prevEdu,
        prevInstitution: student.prevInstitution,
        department: student.department,
        photoPath: student.photoPath,
        batchNumber: student.batchNumber,
        inmateStatus: student.inmateStatus,
        sentenceDuration: student.sentenceDuration,
        currentStatus: student.currentStatus as CurrentStatus,
        residingZone: student.residingZone,
        imprisonmentStartDate: student.imprisonmentStartDate,
        imprisonmentEndDateParole: student.imprisonmentEndDateParole,
        imprisonmentEndDateNoParole: student.imprisonmentEndDateNoParole,
        language: student.language as Language,
        specialSupport: student.specialSupport,
        emergencyContact,
        createdAt: student.createdAt,
        updatedAt: student.updatedAt,
      };

      // If admin, decrypt and include crime type
      if (isAdmin && student.encryptedCrimeType) {
        const adminStudentData: StudentAdminResponse = {
          ...studentData,
          crimeType: decrypt(student.encryptedCrimeType),
        };
        return adminStudentData;
      }

      return studentData;
    } catch (error) {
      logger.error(`Error finding student by ID: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find students with filtering and pagination
   * @param filter Filter criteria
   * @returns Filtered student list with pagination metadata
   */
  static async findAll(filter: StudentFilter): Promise<{
    students: StudentResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        eduType,
        academicYear,
        batchNumber,
        currentStatus,
        language,
        search,
        page = 1,
        limit = 20,
      } = filter;

      // Build where clause based on filters
      const where: any = {
        deletedAt: null,
        ...(eduType && { eduType }),
        ...(academicYear && { academicYear }),
        ...(batchNumber && { batchNumber }),
        ...(currentStatus && { currentStatus }),
        ...(language && { language }),
      };

      // Add search filter if provided
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { fatherName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }

      // Get total count for pagination
      const total = await prisma.student.count({ where });

      // Fetch students with pagination
      const students = await prisma.student.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Format student data for response
      const studentList: StudentResponse[] = students.map((student: StudentRecord) => {
        // Format emergency contact
        const emergencyContact = student.emergencyContact
          ? JSON.parse(student.emergencyContact as string)
          : undefined;

        return {
          id: student.id,
          title: student.title as Title,
          name: student.name,
          fatherName: student.fatherName,
          grandfatherName: student.grandfatherName,
          gender: student.gender as Gender,
          motherName: student.motherName,
          dob: student.dob,
          age: this.calculateAge(student.dob),
          phone: student.phone,
          email: student.email,
          religion: student.religion,
          nationality: student.nationality,
          region: student.region,
          zone: student.zone,
          district: student.district,
          place: student.place,
          registrationDate: student.registrationDate,
          eduStartDate: student.eduStartDate,
          eduEndDate: student.eduEndDate,
          eduDuration: student.eduDuration,
          institution: student.institution,
          academicYear: student.academicYear,
          eduType: student.eduType as EduType,
          prevEdu: student.prevEdu,
          prevInstitution: student.prevInstitution,
          department: student.department,
          photoPath: student.photoPath,
          batchNumber: student.batchNumber,
          inmateStatus: student.inmateStatus,
          sentenceDuration: student.sentenceDuration,
          currentStatus: student.currentStatus as CurrentStatus,
          residingZone: student.residingZone,
          imprisonmentStartDate: student.imprisonmentStartDate,
          imprisonmentEndDateParole: student.imprisonmentEndDateParole,
          imprisonmentEndDateNoParole: student.imprisonmentEndDateNoParole,
          language: student.language as Language,
          specialSupport: student.specialSupport,
          emergencyContact,
          createdAt: student.createdAt,
          updatedAt: student.updatedAt,
        };
      });

      return {
        students: studentList,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding students: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Update student information
   * @param id Student ID
   * @param updateData Data to update
   * @returns Updated student data
   */
  static async update(
    id: string,
    updateData: Partial<StudentCreate>
  ): Promise<StudentResponse | null> {
    try {
      // Find existing student
      const existingStudent = await prisma.student.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

      if (!existingStudent) {
        return null;
      }

      // Check email uniqueness if updating email
      if (updateData.email && updateData.email !== existingStudent.email) {
        const existingEmail = await prisma.student.findFirst({
          where: {
            email: updateData.email,
            id: { not: id },
            deletedAt: null,
          },
        });

        if (existingEmail) {
          throw new Error('Email already in use');
        }
      }

      // Handle crime type encryption if provided
      let encryptedCrimeType = existingStudent.encryptedCrimeType;
      if (updateData.crimeType) {
        encryptedCrimeType = encrypt(updateData.crimeType);
      }

      // Format emergency contact as JSON string if provided
      let emergencyContactData = existingStudent.emergencyContact;
      if (updateData.emergencyContact) {
        emergencyContactData = JSON.stringify(updateData.emergencyContact);
      }

      // Log changes for audit
      const changes: Record<string, { from: any; to: any }> = {};
      Object.keys(updateData).forEach((key) => {
        if (key === 'crimeType') {
          // Special handling for encrypted fields
          if (existingStudent.encryptedCrimeType) {
            changes[key] = {
              from: 'ENCRYPTED',
              to: 'ENCRYPTED_UPDATED',
            };
          } else {
            changes[key] = {
              from: null,
              to: 'ENCRYPTED',
            };
          }
        } else if (key === 'emergencyContact') {
          // Special handling for JSON fields
          changes[key] = {
            from: existingStudent.emergencyContact
              ? 'JSON_DATA'
              : null,
            to: 'JSON_DATA_UPDATED',
          };
        } else if (key in existingStudent && updateData[key as keyof typeof updateData] !== existingStudent[key as keyof typeof existingStudent]) {
          // Other fields
          changes[key] = {
            from: existingStudent[key as keyof typeof existingStudent],
            to: updateData[key as keyof typeof updateData],
          };
        }
      });

      // Update student
      const updated = await prisma.student.update({
        where: { id },
        data: {
          ...updateData,
          encryptedCrimeType,
          emergencyContact: emergencyContactData,
          crimeType: undefined, // Remove crimeType from update data as it's encrypted separately
        },
      });

      // Log student update
      logger.info(`Student updated: ${id}`, {
        action: 'STUDENT_UPDATE',
        studentId: id,
        changes: JSON.stringify(changes),
      });

      // Format emergency contact from JSON string back to object
      const emergencyContact = updated.emergencyContact
        ? JSON.parse(updated.emergencyContact as string)
        : undefined;

      // Return updated student
      return {
        id: updated.id,
        title: updated.title as Title,
        name: updated.name,
        fatherName: updated.fatherName,
        grandfatherName: updated.grandfatherName,
        gender: updated.gender as Gender,
        motherName: updated.motherName,
        dob: updated.dob,
        age: this.calculateAge(updated.dob),
        phone: updated.phone,
        email: updated.email,
        religion: updated.religion,
        nationality: updated.nationality,
        region: updated.region,
        zone: updated.zone,
        district: updated.district,
        place: updated.place,
        registrationDate: updated.registrationDate,
        eduStartDate: updated.eduStartDate,
        eduEndDate: updated.eduEndDate,
        eduDuration: updated.eduDuration,
        institution: updated.institution,
        academicYear: updated.academicYear,
        eduType: updated.eduType as EduType,
        prevEdu: updated.prevEdu,
        prevInstitution: updated.prevInstitution,
        department: updated.department,
        photoPath: updated.photoPath,
        batchNumber: updated.batchNumber,
        inmateStatus: updated.inmateStatus,
        sentenceDuration: updated.sentenceDuration,
        currentStatus: updated.currentStatus as CurrentStatus,
        residingZone: updated.residingZone,
        imprisonmentStartDate: updated.imprisonmentStartDate,
        imprisonmentEndDateParole: updated.imprisonmentEndDateParole,
        imprisonmentEndDateNoParole: updated.imprisonmentEndDateNoParole,
        language: updated.language as Language,
        specialSupport: updated.specialSupport,
        emergencyContact,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    } catch (error) {
      logger.error(`Error updating student: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Soft delete a student
   * @param id Student ID
   * @returns True if deleted, false if not found
   */
  static async delete(id: string): Promise<boolean> {
    try {
      // Find existing student
      const existingStudent = await prisma.student.findFirst({
        where: {
          id,
          deletedAt: null,
        },
      });

      if (!existingStudent) {
        return false;
      }

      // Soft delete by setting deletedAt timestamp
      await prisma.student.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });

      // Log student deletion
      logger.info(`Student deleted: ${id}`, {
        action: 'STUDENT_DELETE',
        studentId: id,
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting student: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Save student photo
   * @param id Student ID
   * @param file File buffer
   * @param extension File extension (.jpg, .png)
   * @returns Photo file path
   */
  static async savePhoto(
    id: string,
    file: Buffer,
    extension: string
  ): Promise<string> {
    try {
      // Ensure uploads directory exists
      const uploadsDir = path.join(process.cwd(), 'uploads', 'students');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Create file path
      const fileName = `${id}${extension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Write file
      fs.writeFileSync(filePath, file);

      // Update student record with photo path
      const relativePath = `/uploads/students/${fileName}`;
      await prisma.student.update({
        where: { id },
        data: {
          photoPath: relativePath,
        },
      });

      logger.info(`Student photo saved: ${id}`, {
        action: 'STUDENT_PHOTO_SAVE',
        studentId: id,
        filePath: relativePath,
      });

      return relativePath;
    } catch (error) {
      logger.error(`Error saving student photo: ${(error as Error).message}`);
      throw error;
    }
  }
} 