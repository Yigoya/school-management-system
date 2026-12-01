import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

import { BaseController } from './base.controller';
import { generateTokens, refreshAccessToken, revokeAllTokens } from '../utils/jwt';
import { logger } from '../utils/logger';

// Define UserRole enum since we can't import it directly from Prisma
enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

const prisma = new PrismaClient();

export class AuthController extends BaseController {
  /**
   * User registration
   */
  register = this.createHandler(async (req: Request, res: Response) => {
    const { email, password, role, firstName, lastName, preferredLanguage } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return this.sendError(res, 400, 'User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in transaction to ensure profile is also created
    const result = await prisma.$transaction(async (tx: PrismaClient) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: role as UserRole,
          preferredLanguage: preferredLanguage || 'ENGLISH',
          profile: {
            create: {
              firstName,
              lastName,
              gender: 'OTHER', // Default, can be updated later
            },
          },
        },
        include: {
          profile: true,
        },
      });

      // Based on role, create appropriate record
      if (role === 'STUDENT') {
        await tx.student.create({
          data: {
            userId: user.id,
            registrationId: `STU-${Date.now().toString(36).toUpperCase()}`,
          },
        });
      } else if (role === 'TEACHER') {
        await tx.teacher.create({
          data: {
            userId: user.id,
            employeeId: `TCH-${Date.now().toString(36).toUpperCase()}`,
            specialization: req.body.specialization || 'General',
            qualification: req.body.qualification || 'Not specified',
          },
        });
      } else if (role === 'ADMIN') {
        await tx.admin.create({
          data: {
            userId: user.id,
            isSuperAdmin: false
          },
        });
      }

      return user;
    });

    // Generate tokens
    const tokens = await generateTokens({
      userId: result.id,
      email: result.email,
      role: result.role,
    });

    return this.sendSuccess(
      res,
      {
        user: {
          id: result.id,
          email: result.email,
          role: result.role,
          firstName: result.profile?.firstName,
          lastName: result.profile?.lastName,
        },
        ...tokens,
      },
      201,
      'User registered successfully'
    );
  });

  /**
   * User login
   */
  login = this.createHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
      },
    });

    if (!user) {
      return this.sendError(res, 401, 'Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      return this.sendError(res, 403, 'Account is disabled');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return this.sendError(res, 401, 'Invalid email or password');
    }

    // Generate tokens
    const tokens = await generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return this.sendSuccess(
      res,
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.profile?.firstName,
          lastName: user.profile?.lastName,
        },
        ...tokens,
      },
      200,
      'Login successful'
    );
  });

  /**
   * Refresh access token
   */
  refreshToken = this.createHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return this.sendError(res, 400, 'Refresh token is required');
    }

    const tokens = await refreshAccessToken(refreshToken);

    if (!tokens) {
      return this.sendError(res, 401, 'Invalid or expired refresh token');
    }

    return this.sendSuccess(
      res,
      tokens,
      200,
      'Token refreshed successfully'
    );
  });

  /**
   * User logout
   */
  logout = this.createHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return this.sendError(res, 400, 'Refresh token is required');
    }

    try {
      // Revoke the refresh token
      await prisma.refreshToken.updateMany({
        where: {
          token: refreshToken,
        },
        data: {
          isRevoked: true,
        },
      });

      return this.sendSuccess(res, {}, 200, 'Logout successful');
    } catch (error) {
      logger.error(`Logout error: ${(error as Error).message}`);
      return this.sendError(res, 500, 'Logout failed');
    }
  });

  /**
   * Revoke all tokens for a user (logout from all devices)
   */
  logoutAll = this.createHandler(async (req: Request, res: Response) => {
    // Get user ID from authenticated request
    const userId = req.user?.userId;

    if (!userId) {
      return this.sendError(res, 401, 'Authentication required');
    }

    await revokeAllTokens(userId);

    return this.sendSuccess(res, {}, 200, 'Logged out from all devices');
  });

  /**
   * Change password
   */
  changePassword = this.createHandler(async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return this.sendError(res, 401, 'Authentication required');
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return this.sendError(res, 404, 'User not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return this.sendError(res, 401, 'Current password is incorrect');
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Revoke all tokens for security
    await revokeAllTokens(userId);

    return this.sendSuccess(
      res,
      {},
      200,
      'Password changed successfully. Please log in again.'
    );
  });
} 