import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { Grade } from './grade.model';

const prisma = new PrismaClient();

// ApprovalStatus enum (matching Prisma schema)
export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// PendingApproval create interface
export interface PendingApprovalCreate {
  gradeId: string;
  teacherId: string;
  newMarks: number;
  reason?: string;
}

// PendingApproval update interface
export interface PendingApprovalUpdate {
  status: ApprovalStatus;
  adminId: string;
}

// PendingApproval response interface
export interface PendingApprovalResponse {
  id: string;
  gradeId: string;
  teacherId: string;
  newMarks: number;
  reason?: string;
  status: ApprovalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class PendingApproval {
  /**
   * Create a new pending approval for grade update
   * @param approvalData PendingApproval data for creation
   * @returns Created pending approval data
   */
  static async create(approvalData: PendingApprovalCreate): Promise<PendingApprovalResponse> {
    try {
      // Validation checks
      if (approvalData.newMarks < 0 || approvalData.newMarks > 100) {
        throw new Error('Marks must be between 0 and 100');
      }

      // Check if grade exists
      const grade = await Grade.findById(approvalData.gradeId);
      if (!grade) {
        throw new Error('Grade not found');
      }

      // Check if there's already a pending approval for this grade
      const existingApproval = await prisma.pendingApproval.findFirst({
        where: {
          gradeId: approvalData.gradeId,
          status: 'PENDING'
        }
      });

      if (existingApproval) {
        throw new Error('There is already a pending approval for this grade');
      }

      // Generate UUID
      const approvalId = uuidv4();

      // Create pending approval
      const pendingApproval = await prisma.pendingApproval.create({
        data: {
          id: approvalId,
          gradeId: approvalData.gradeId,
          teacherId: approvalData.teacherId,
          newMarks: approvalData.newMarks,
          reason: approvalData.reason,
          status: 'PENDING',
        },
      });

      // Log pending approval creation
      logger.info(`Pending approval created: ${approvalId}`, {
        action: 'PENDING_APPROVAL_CREATE',
        approvalId,
        gradeId: approvalData.gradeId,
        teacherId: approvalData.teacherId,
        oldMarks: grade.marks,
        newMarks: approvalData.newMarks,
      });

      // Return pending approval data
      return {
        id: pendingApproval.id,
        gradeId: pendingApproval.gradeId,
        teacherId: pendingApproval.teacherId,
        newMarks: pendingApproval.newMarks,
        reason: pendingApproval.reason || undefined,
        status: pendingApproval.status as ApprovalStatus,
        createdAt: pendingApproval.createdAt,
        updatedAt: pendingApproval.updatedAt,
      };
    } catch (error) {
      logger.error(`Error creating pending approval: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Find pending approval by ID
   * @param id PendingApproval ID
   * @returns PendingApproval data
   */
  static async findById(id: string): Promise<PendingApprovalResponse | null> {
    try {
      // Find pending approval by ID
      const pendingApproval = await prisma.pendingApproval.findUnique({
        where: { id },
        include: {
          grade: {
            include: {
              student: {
                include: {
                  user: {
                    include: {
                      profile: true,
                    },
                  },
                },
              },
              course: true,
            },
          },
          teacher: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      if (!pendingApproval) {
        return null;
      }

      // Return pending approval data
      return {
        id: pendingApproval.id,
        gradeId: pendingApproval.gradeId,
        teacherId: pendingApproval.teacherId,
        newMarks: pendingApproval.newMarks,
        reason: pendingApproval.reason || undefined,
        status: pendingApproval.status as ApprovalStatus,
        createdAt: pendingApproval.createdAt,
        updatedAt: pendingApproval.updatedAt,
      };
    } catch (error) {
      logger.error(`Error finding pending approval: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Find all pending approvals with pagination
   * @param page Page number
   * @param limit Items per page
   * @returns Paginated pending approvals
   */
  static async findAll(page = 1, limit = 20): Promise<{
    pendingApprovals: PendingApprovalResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      // Get total count for pagination
      const total = await prisma.pendingApproval.count({
        where: { status: 'PENDING' },
      });

      // Fetch pending approvals with pagination
      const pendingApprovalsData = await prisma.pendingApproval.findMany({
        where: { status: 'PENDING' },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          grade: {
            include: {
              student: {
                include: {
                  user: {
                    include: {
                      profile: true,
                    },
                  },
                },
              },
              course: true,
            },
          },
          teacher: {
            include: {
              user: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      });

      // Map pending approvals to response format
      const pendingApprovals = pendingApprovalsData.map((approval) => ({
        id: approval.id,
        gradeId: approval.gradeId,
        teacherId: approval.teacherId,
        newMarks: approval.newMarks,
        reason: approval.reason || undefined,
        status: approval.status as ApprovalStatus,
        createdAt: approval.createdAt,
        updatedAt: approval.updatedAt,
      }));

      return {
        pendingApprovals,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error finding pending approvals: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Process approval (approve or reject)
   * @param id PendingApproval ID
   * @param updateData Update data (status and adminId)
   * @returns Updated grade data if approved, or pending approval data if rejected
   */
  static async processApproval(id: string, updateData: PendingApprovalUpdate): Promise<any> {
    try {
      // Find pending approval
      const pendingApproval = await prisma.pendingApproval.findUnique({
        where: { id },
        include: {
          grade: true,
        },
      });

      if (!pendingApproval) {
        throw new Error('Pending approval not found');
      }

      if (pendingApproval.status !== 'PENDING') {
        throw new Error('This approval has already been processed');
      }

      // Update the pending approval status
      const updatedApproval = await prisma.pendingApproval.update({
        where: { id },
        data: {
          status: updateData.status,
        },
      });

      // Log the action
      logger.info(`Pending approval processed: ${id}`, {
        action: 'PENDING_APPROVAL_PROCESS',
        approvalId: id,
        status: updateData.status,
        adminId: updateData.adminId,
        gradeId: pendingApproval.gradeId,
        oldMarks: pendingApproval.grade.marks,
        newMarks: pendingApproval.newMarks,
      });

      // If approved, update the grade
      if (updateData.status === ApprovalStatus.APPROVED) {
        // Update the grade through the Grade model
        const updatedGrade = await Grade.updateMarks(
          pendingApproval.gradeId,
          pendingApproval.newMarks
        );

        return {
          success: true,
          status: updateData.status,
          grade: updatedGrade,
        };
      }

      // If rejected, just return the updated approval
      return {
        success: true,
        status: updateData.status,
        approval: {
          id: updatedApproval.id,
          gradeId: updatedApproval.gradeId,
          teacherId: updatedApproval.teacherId,
          newMarks: updatedApproval.newMarks,
          reason: updatedApproval.reason || undefined,
          status: updatedApproval.status as ApprovalStatus,
          createdAt: updatedApproval.createdAt,
          updatedAt: updatedApproval.updatedAt,
        },
      };
    } catch (error) {
      logger.error(`Error processing approval: ${(error as Error).message}`);
      throw error;
    }
  }
} 