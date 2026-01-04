import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateShiftDto, UpdateShiftDto, AssignShiftDto } from './dto';

@Injectable()
export class ShiftsService {
  constructor(private prisma: PrismaService) {}

  async create(createShiftDto: CreateShiftDto, userId: string) {
    const shift = await this.prisma.shift.create({
      data: createShiftDto,
    });

    await this.logAudit(userId, 'CREATE', 'Shift', shift.id, null, {
      name: shift.name,
      code: shift.code,
    });

    return shift;
  }

  async findAll() {
    const shifts = await this.prisma.shift.findMany({
      where: { deletedAt: null },
      include: {
        _count: {
          select: {
            employeeShifts: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return {
      data: shifts.map((shift) => ({
        ...shift,
        employeeCount: shift._count.employeeShifts,
      })),
    };
  }

  async findOne(id: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id, deletedAt: null },
      include: {
        employeeShifts: {
          where: { isActive: true },
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    return shift;
  }

  async update(id: string, updateShiftDto: UpdateShiftDto, userId: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id, deletedAt: null },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    const oldValues = { ...shift };

    const updatedShift = await this.prisma.shift.update({
      where: { id },
      data: updateShiftDto,
    });

    await this.logAudit(userId, 'UPDATE', 'Shift', id, oldValues, updateShiftDto);

    return updatedShift;
  }

  async remove(id: string, userId: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id, deletedAt: null },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    // Check if shift has active employees
    const activeAssignments = await this.prisma.employeeShift.count({
      where: {
        shiftId: id,
        isActive: true,
      },
    });

    if (activeAssignments > 0) {
      throw new BadRequestException(
        'Cannot delete shift with active employee assignments',
      );
    }

    await this.prisma.shift.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.logAudit(userId, 'DELETE', 'Shift', id, shift, null);

    return { message: 'Shift deleted successfully' };
  }

  async assignShift(assignShiftDto: AssignShiftDto, userId: string) {
    const { employeeIds, shiftId, startDate, endDate } = assignShiftDto;

    // Validate shift
    const shift = await this.prisma.shift.findUnique({
      where: { id: shiftId },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    // Validate employees
    const employees = await this.prisma.employee.findMany({
      where: {
        id: { in: employeeIds },
        deletedAt: null,
      },
    });

    if (employees.length !== employeeIds.length) {
      throw new BadRequestException('One or more employees not found');
    }

    // Deactivate existing shifts for these employees
    await this.prisma.employeeShift.updateMany({
      where: {
        employeeId: { in: employeeIds },
        isActive: true,
      },
      data: {
        isActive: false,
        endDate: new Date(startDate),
      },
    });

    // Create new assignments
    const assignments = await Promise.all(
      employeeIds.map((employeeId) =>
        this.prisma.employeeShift.create({
          data: {
            employeeId,
            shiftId,
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : null,
            isActive: true,
          },
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                firstName: true,
                lastName: true,
              },
            },
            shift: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        }),
      ),
    );

    await this.logAudit(userId, 'CREATE', 'EmployeeShift', 'bulk', null, {
      employeeIds,
      shiftId,
      count: assignments.length,
    });

    return {
      message: `Shift assigned to ${assignments.length} employees`,
      assignments: assignments.map((a) => ({
        id: a.id,
        employee: a.employee,
        shift: a.shift,
        startDate: a.startDate,
        endDate: a.endDate,
      })),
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

