import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveTypeDto, UpdateLeaveTypeDto } from './dto';

@Injectable()
export class LeaveTypesService {
  constructor(private prisma: PrismaService) {}

  async create(createLeaveTypeDto: CreateLeaveTypeDto, userId: string) {
    // Check if code already exists
    const existing = await this.prisma.leaveType.findUnique({
      where: { code: createLeaveTypeDto.code },
    });

    if (existing) {
      throw new BadRequestException('Leave type with this code already exists');
    }

    const leaveType = await this.prisma.leaveType.create({
      data: createLeaveTypeDto,
    });

    await this.logAudit(userId, 'CREATE', 'LeaveType', leaveType.id, null, {
      name: leaveType.name,
      code: leaveType.code,
    });

    return leaveType;
  }

  async findAll() {
    const leaveTypes = await this.prisma.leaveType.findMany({
      where: { deletedAt: null },
      include: {
        _count: {
          select: {
            leaveRequests: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return {
      data: leaveTypes.map((lt) => ({
        ...lt,
        requestCount: lt._count.leaveRequests,
      })),
    };
  }

  async findOne(id: string) {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id, deletedAt: null },
      include: {
        leavePolicies: {
          where: { isActive: true },
        },
        _count: {
          select: {
            leaveRequests: true,
            leaveBalances: true,
          },
        },
      },
    });

    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    return leaveType;
  }

  async update(id: string, updateLeaveTypeDto: UpdateLeaveTypeDto, userId: string) {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id, deletedAt: null },
    });

    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    const oldValues = { ...leaveType };

    const updatedLeaveType = await this.prisma.leaveType.update({
      where: { id },
      data: updateLeaveTypeDto,
    });

    await this.logAudit(userId, 'UPDATE', 'LeaveType', id, oldValues, updateLeaveTypeDto);

    return updatedLeaveType;
  }

  async remove(id: string, userId: string) {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id, deletedAt: null },
    });

    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    // Check if leave type has active requests
    const activeRequests = await this.prisma.leaveRequest.count({
      where: {
        leaveTypeId: id,
        status: { in: ['PENDING', 'APPROVED'] },
      },
    });

    if (activeRequests > 0) {
      throw new BadRequestException(
        'Cannot delete leave type with active leave requests',
      );
    }

    await this.prisma.leaveType.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.logAudit(userId, 'DELETE', 'LeaveType', id, leaveType, null);

    return { message: 'Leave type deleted successfully' };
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

