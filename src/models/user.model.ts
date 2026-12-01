import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// Define enums
enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

enum Language {
  AMHARIC = 'AMHARIC',
  ENGLISH = 'ENGLISH',
  AFAN_OROMO = 'AFAN_OROMO'
}

export interface UserCreate {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  language?: Language;
  firstName: string;
  lastName: string;
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  language: Language;
}

export class User {
  /**
   * Creates a new user
   * @param userData - User data for creation
   * @returns Created user without sensitive fields
   */
  static async create(userData: UserCreate): Promise<UserResponse> {
    try {
      // Check if user with email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash the password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      // Create a unique ID
      const userId = uuidv4();

      // Create user in transaction to ensure profile is also created
      const user = await prisma.$transaction(async (tx) => {
        // Create user
        const newUser = await tx.user.create({
          data: {
            id: userId,
            email: userData.email,
            password: hashedPassword,
            role: userData.role,
            preferredLanguage: userData.language || Language.ENGLISH,
            profile: {
              create: {
                firstName: userData.firstName,
                lastName: userData.lastName,
                gender: 'OTHER', // Default, can be updated later
              },
            },
          },
          include: {
            profile: true,
          },
        });

        // Based on role, create appropriate record
        if (userData.role === UserRole.STUDENT) {
          await tx.student.create({
            data: {
              userId: newUser.id,
              registrationId: `STU-${Date.now().toString(36).toUpperCase()}`,
            },
          });
        } else if (userData.role === UserRole.TEACHER) {
          await tx.teacher.create({
            data: {
              userId: newUser.id,
              employeeId: `TCH-${Date.now().toString(36).toUpperCase()}`,
              specialization: 'General',
              qualification: 'Not specified',
            },
          });
        } else if (userData.role === UserRole.ADMIN) {
          await tx.admin.create({
            data: {
              userId: newUser.id,
              employeeId: `ADM-${Date.now().toString(36).toUpperCase()}`,
              department: 'Administration',
            },
          });
        }

        return newUser;
      });

      // Log user creation
      logger.info(`User created: ${user.id}, role: ${user.role}`, { 
        userId: user.id, 
        action: 'USER_CREATE',
        role: user.role
      });

      // Return user without sensitive information
      return {
        id: user.id,
        username: user.email.split('@')[0], // Using email prefix as username
        email: user.email,
        role: user.role as UserRole,
        language: user.preferredLanguage as Language,
      };
    } catch (error) {
      logger.error(`User creation error: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Verify user credentials
   * @param email - User email
   * @param password - User password
   * @returns User data if credentials are valid, null otherwise
   */
  static async verifyCredentials(email: string, password: string): Promise<UserResponse | null> {
    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          profile: true,
        },
      });

      if (!user) {
        logger.warn(`Login attempt with non-existent email: ${email}`);
        return null;
      }

      // Check if user is active
      if (!user.isActive) {
        logger.warn(`Login attempt for inactive account: ${email}`);
        return null;
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        logger.warn(`Invalid password attempt for user: ${email}`);
        return null;
      }

      // Log successful authentication
      logger.info(`User authenticated: ${user.id}`, { 
        userId: user.id, 
        action: 'USER_LOGIN'
      });

      // Return user without sensitive information
      return {
        id: user.id,
        username: user.email.split('@')[0], // Using email prefix as username
        email: user.email,
        role: user.role as UserRole,
        language: user.preferredLanguage as Language,
      };
    } catch (error) {
      logger.error(`Authentication error: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find user by ID
   * @param id - User ID
   * @returns User data without sensitive fields
   */
  static async findById(id: string): Promise<UserResponse | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        username: user.email.split('@')[0], // Using email prefix as username
        email: user.email,
        role: user.role as UserRole,
        language: user.preferredLanguage as Language,
      };
    } catch (error) {
      logger.error(`Error finding user by ID: ${(error as Error).message}`);
      return null;
    }
  }
} 