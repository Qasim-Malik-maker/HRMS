import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../common/services/email.service';
import {
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  ApproveLeaveDto,
  RejectLeaveDto,
  LeaveQueryDto,
} from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class LeavesService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async create(
    employeeId: string,
    createLeaveRequestDto: CreateLeaveRequestDto,
    userId: string,
  ) {
    const {
      leaveTypeId,
      startDate,
      endDate,
      isHalfDay,
      reason,
      attachment,
    } = createLeaveRequestDto;

    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    // Validate dates
    if (start > end) {
      throw new BadRequestException('Start date must be before end date');
    }

    if (start < new Date()) {
      throw new BadRequestException('Start date cannot be in the past');
    }

    // Get leave type
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id: leaveTypeId },
      include: {
        leavePolicies: {
          where: { isActive: true },
        },
      },
    });

    if (!leaveType || !leaveType.isActive) {
      throw new NotFoundException('Leave type not found or inactive');
    }

    // Calculate total days
    const totalDays = this.calculateLeaveDays(start, end, isHalfDay);

    // Check leave balance
    const currentYear = new Date().getFullYear();
    const leaveBalance = await this.prisma.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId,
          leaveTypeId,
          year: currentYear,
        },
      },
    });

    if (!leaveBalance) {
      throw new NotFoundException('Leave balance not found. Please contact HR.');
    }

    const availableDays = leaveBalance.totalDays - leaveBalance.usedDays;
    if (totalDays > availableDays) {
      throw new BadRequestException(
        `Insufficient leave balance. Available: ${availableDays} days, Requested: ${totalDays} days`,
      );
    }

    // Check leave policy
    const policy = leaveType.leavePolicies[0];
    if (policy) {
      // Check minimum notice
      const daysUntilStart = Math.floor(
        (start.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
      );
      if (daysUntilStart < policy.minNoticeDays) {
        throw new BadRequestException(
          `Minimum ${policy.minNoticeDays} days notice required`,
        );
      }

      // Check max consecutive days
      if (policy.maxConsecutiveDays && totalDays > policy.maxConsecutiveDays) {
        throw new BadRequestException(
          `Maximum ${policy.maxConsecutiveDays} consecutive days allowed`,
        );
      }
    }

    // Check for overlapping leaves
    const overlapping = await this.prisma.leaveRequest.findFirst({
      where: {
        employeeId,
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          {
            startDate: { lte: end },
            endDate: { gte: start },
          },
        ],
      },
    });

    if (overlapping) {
      throw new BadRequestException(
        'You already have a leave request for this period',
      );
    }

    // Get employee for manager assignment
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        manager: true,
      },
    });

    // Create leave request
    const leaveRequest = await this.prisma.leaveRequest.create({
      data: {
        employeeId,
        leaveTypeId,
        startDate: start,
        endDate: end,
        totalDays,
        isHalfDay,
        reason,
        attachment,
        status: 'PENDING',
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeCode: true,
            manager: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    // Create approval workflow
    if (leaveType.requiresApproval && employee.manager) {
      await this.prisma.leaveApproval.create({
        data: {
          leaveRequestId: leaveRequest.id,
          approverId: employee.manager.id,
          level: 1,
          status: 'PENDING',
        },
      });

      // Send notification to manager
      await this.emailService.sendLeaveApprovalNotification(
        employee.manager.email,
        employee.firstName + ' ' + employee.lastName,
        leaveRequest,
      );
    } else {
      // Auto-approve if no approval required
      await this.approveLeave(leaveRequest.id, userId, {
        comment: 'Auto-approved',
      });
    }

    // Send confirmation to employee
    await this.emailService.sendLeaveApplicationConfirmation(
      employee.email,
      leaveRequest,
    );

    await this.logAudit(userId, 'CREATE', 'LeaveRequest', leaveRequest.id, null, {
      employeeId,
      leaveTypeId,
      startDate: start,
      endDate: end,
      totalDays,
    });

    return this.formatLeaveRequestResponse(leaveRequest);
  }

  async findAll(employeeId: string, query: LeaveQueryDto) {
    const { status, leaveTypeId, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.LeaveRequestWhereInput = {
      employeeId,
      ...(status && { status }),
      ...(leaveTypeId && { leaveTypeId }),
    };

    const [requests, total] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          leaveType: true,
          approvals: {
            include: {
              // Note: approverId is a string, not a relation in schema
              // We'll need to fetch approver separately if needed
            },
          },
        },
      }),
      this.prisma.leaveRequest.count({ where }),
    ]);

    return {
      data: requests.map((req) => this.formatLeaveRequestResponse(req)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, employeeId?: string) {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeCode: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        leaveType: true,
        approvals: true,
      },
    });

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    // Check if employee can view this request
    if (employeeId && leaveRequest.employeeId !== employeeId) {
      // Check if user is manager or HR
      // This should be done with guards, but for now we'll allow it
    }

    return this.formatLeaveRequestResponse(leaveRequest);
  }

  async update(
    id: string,
    employeeId: string,
    updateLeaveRequestDto: UpdateLeaveRequestDto,
    userId: string,
  ) {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.employeeId !== employeeId) {
      throw new ForbiddenException('You can only update your own leave requests');
    }

    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException(
        'Cannot update leave request that is not pending',
      );
    }

    const oldValues = { ...leaveRequest };

    // Recalculate if dates changed
    let updateData: any = { ...updateLeaveRequestDto };
    if (updateLeaveRequestDto.startDate || updateLeaveRequestDto.endDate) {
      const start = new Date(
        updateLeaveRequestDto.startDate || leaveRequest.startDate,
      );
      const end = new Date(updateLeaveRequestDto.endDate || leaveRequest.endDate);
      const isHalfDay = updateLeaveRequestDto.isHalfDay ?? leaveRequest.isHalfDay;
      updateData.totalDays = this.calculateLeaveDays(start, end, isHalfDay);
    }

    const updatedRequest = await this.prisma.leaveRequest.update({
      where: { id },
      data: updateData,
      include: {
        employee: true,
        leaveType: true,
        approvals: true,
      },
    });

    await this.logAudit(userId, 'UPDATE', 'LeaveRequest', id, oldValues, updateData);

    return this.formatLeaveRequestResponse(updatedRequest);
  }

  async cancel(id: string, employeeId: string, userId: string) {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.employeeId !== employeeId) {
      throw new ForbiddenException('You can only cancel your own leave requests');
    }

    if (leaveRequest.status === 'APPROVED') {
      // Refund leave balance
      await this.refundLeaveBalance(
        leaveRequest.employeeId,
        leaveRequest.leaveTypeId,
        Number(leaveRequest.totalDays),
      );
    }

    await this.prisma.leaveRequest.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    await this.logAudit(userId, 'UPDATE', 'LeaveRequest', id, leaveRequest, {
      status: 'CANCELLED',
    });

    return { message: 'Leave request cancelled successfully' };
  }

  async approveLeave(
    id: string,
    approverId: string,
    approveLeaveDto: ApproveLeaveDto,
  ) {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        employee: true,
        leaveType: true,
        approvals: true,
      },
    });

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException('Leave request is not pending');
    }

    // Find pending approval for this approver
    const pendingApproval = leaveRequest.approvals.find(
      (a) => a.approverId === approverId && a.status === 'PENDING',
    );

    if (!pendingApproval) {
      throw new BadRequestException('No pending approval found for you');
    }

    // Update approval
    await this.prisma.leaveApproval.update({
      where: { id: pendingApproval.id },
      data: {
        status: 'APPROVED',
        comment: approveLeaveDto.comment,
        approvedAt: new Date(),
      },
    });

    // Check if all approvals are done
    const allApprovals = await this.prisma.leaveApproval.findMany({
      where: { leaveRequestId: id },
    });

    const allApproved = allApprovals.every((a) => a.status === 'APPROVED');
    const anyRejected = allApprovals.some((a) => a.status === 'REJECTED');

    if (anyRejected) {
      await this.prisma.leaveRequest.update({
        where: { id },
        data: { status: 'REJECTED' },
      });
    } else if (allApproved) {
      // All approvals done, approve the leave
      await this.prisma.leaveRequest.update({
        where: { id },
        data: { status: 'APPROVED' },
      });

      // Deduct from leave balance
      await this.deductLeaveBalance(
        leaveRequest.employeeId,
        leaveRequest.leaveTypeId,
        Number(leaveRequest.totalDays),
      );

      // Send approval email
      await this.emailService.sendLeaveApprovalNotification(
        leaveRequest.employee.email,
        leaveRequest.employee.firstName + ' ' + leaveRequest.employee.lastName,
        leaveRequest,
        true,
      );
    }

    await this.logAudit(approverId, 'UPDATE', 'LeaveRequest', id, leaveRequest, {
      status: allApproved ? 'APPROVED' : 'PENDING',
      approvedBy: approverId,
    });

    return { message: 'Leave request approved successfully' };
  }

  async rejectLeave(
    id: string,
    approverId: string,
    rejectLeaveDto: RejectLeaveDto,
  ) {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        employee: true,
        approvals: true,
      },
    });

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException('Leave request is not pending');
    }

    // Find pending approval
    const pendingApproval = leaveRequest.approvals.find(
      (a) => a.approverId === approverId && a.status === 'PENDING',
    );

    if (!pendingApproval) {
      throw new BadRequestException('No pending approval found for you');
    }

    // Update approval
    await this.prisma.leaveApproval.update({
      where: { id: pendingApproval.id },
      data: {
        status: 'REJECTED',
        comment: rejectLeaveDto.comment,
        approvedAt: new Date(),
      },
    });

    // Reject the leave request
    await this.prisma.leaveRequest.update({
      where: { id },
      data: { status: 'REJECTED' },
    });

    // Send rejection email
    await this.emailService.sendLeaveRejectionNotification(
      leaveRequest.employee.email,
      leaveRequest.employee.firstName + ' ' + leaveRequest.employee.lastName,
      leaveRequest,
      rejectLeaveDto.comment,
    );

    await this.logAudit(approverId, 'UPDATE', 'LeaveRequest', id, leaveRequest, {
      status: 'REJECTED',
      rejectedBy: approverId,
    });

    return { message: 'Leave request rejected' };
  }

  async getBalance(employeeId: string) {
    const currentYear = new Date().getFullYear();

    const balances = await this.prisma.leaveBalance.findMany({
      where: {
        employeeId,
        year: currentYear,
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            maxDays: true,
          },
        },
      },
    });

    return {
      data: balances.map((balance) => ({
        leaveType: balance.leaveType,
        totalDays: balance.totalDays,
        usedDays: balance.usedDays,
        availableDays: balance.totalDays - balance.usedDays,
        carryForward: balance.carryForward,
        encashed: balance.encashed,
      })),
    };
  }

  async getPendingApprovals(approverId: string) {
    // Get all leave requests where this user is an approver
    const approvals = await this.prisma.leaveApproval.findMany({
      where: {
        approverId,
        status: 'PENDING',
      },
      include: {
        leaveRequest: {
          include: {
            employee: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                employeeCode: true,
                email: true,
                department: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            leaveType: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      data: approvals.map((approval) => ({
        id: approval.id,
        leaveRequest: this.formatLeaveRequestResponse(approval.leaveRequest),
        level: approval.level,
        status: approval.status,
        createdAt: approval.createdAt,
      })),
    };
  }

  async getTeamLeaves(managerId: string, query: LeaveQueryDto) {
    // Get all employees reporting to this manager
    const teamEmployees = await this.prisma.employee.findMany({
      where: {
        managerId,
        deletedAt: null,
        status: 'ACTIVE',
      },
      select: { id: true },
    });

    const employeeIds = teamEmployees.map((e) => e.id);

    const { status, leaveTypeId, startDate, endDate, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.LeaveRequestWhereInput = {
      employeeId: { in: employeeIds },
      ...(status && { status }),
      ...(leaveTypeId && { leaveTypeId }),
      ...(startDate &&
        endDate && {
          OR: [
            {
              startDate: { lte: new Date(endDate) },
              endDate: { gte: new Date(startDate) },
            },
          ],
        }),
    };

    const [requests, total] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeCode: true,
              department: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          leaveType: true,
          approvals: true,
        },
      }),
      this.prisma.leaveRequest.count({ where }),
    ]);

    return {
      data: requests.map((req) => this.formatLeaveRequestResponse(req)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private calculateLeaveDays(start: Date, end: Date, isHalfDay: boolean): number {
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (isHalfDay) {
      return 0.5;
    }

    return diffDays;
  }

  private async deductLeaveBalance(
    employeeId: string,
    leaveTypeId: string,
    days: number,
  ) {
    const currentYear = new Date().getFullYear();

    await this.prisma.leaveBalance.update({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId,
          leaveTypeId,
          year: currentYear,
        },
      },
      data: {
        usedDays: {
          increment: days,
        },
      },
    });
  }

  private async refundLeaveBalance(
    employeeId: string,
    leaveTypeId: string,
    days: number,
  ) {
    const currentYear = new Date().getFullYear();

    await this.prisma.leaveBalance.update({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId,
          leaveTypeId,
          year: currentYear,
        },
      },
      data: {
        usedDays: {
          decrement: days,
        },
      },
    });
  }

  private formatLeaveRequestResponse(leaveRequest: any) {
    return {
      id: leaveRequest.id,
      employee: leaveRequest.employee
        ? {
            id: leaveRequest.employee.id,
            name: `${leaveRequest.employee.firstName} ${leaveRequest.employee.lastName}`,
            employeeCode: leaveRequest.employee.employeeCode,
            email: leaveRequest.employee.email,
            department: leaveRequest.employee.department,
          }
        : null,
      leaveType: leaveRequest.leaveType
        ? {
            id: leaveRequest.leaveType.id,
            name: leaveRequest.leaveType.name,
            code: leaveRequest.leaveType.code,
          }
        : null,
      startDate: leaveRequest.startDate,
      endDate: leaveRequest.endDate,
      totalDays: Number(leaveRequest.totalDays),
      isHalfDay: leaveRequest.isHalfDay,
      reason: leaveRequest.reason,
      attachment: leaveRequest.attachment,
      status: leaveRequest.status,
      approvals: leaveRequest.approvals
        ? leaveRequest.approvals.map((a: any) => ({
            id: a.id,
            level: a.level,
            status: a.status,
            comment: a.comment,
            approvedAt: a.approvedAt,
          }))
        : [],
      createdAt: leaveRequest.createdAt,
      updatedAt: leaveRequest.updatedAt,
    };
  }

  private async logAudit(
    userId: string,
    action: string,
    entity: string,
    entityId: string,
    oldValues: any,
    newValues: any,
  ) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        oldValues: oldValues ? JSON.parse(JSON.stringify(oldValues)) : null,
        newValues: newValues ? JSON.parse(JSON.stringify(newValues)) : null,
      },
    });
  }
}

