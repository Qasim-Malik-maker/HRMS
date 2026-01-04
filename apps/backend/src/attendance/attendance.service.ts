import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ClockInDto,
  ClockOutDto,
  ManualEntryDto,
  AttendanceQueryDto,
} from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async clockIn(employeeId: string, clockInDto: ClockInDto, userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already clocked in today
    const existingRecord = await this.prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
    });

    if (existingRecord && existingRecord.clockIn) {
      throw new BadRequestException('Already clocked in today');
    }

    const clockInTime = new Date();

    // Get employee's current shift
    const employeeShift = await this.getCurrentShift(employeeId);

    // Check if late
    const isLate = await this.checkIfLate(clockInTime, employeeShift);

    // Create or update attendance record
    const attendance = await this.prisma.attendanceRecord.upsert({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
      update: {
        clockIn: clockInTime,
        isLate,
        latitude: clockInDto.latitude,
        longitude: clockInDto.longitude,
        location: clockInDto.location,
        deviceInfo: clockInDto.deviceInfo,
        ipAddress: clockInDto.ipAddress,
        photo: clockInDto.photo,
        status: 'PRESENT',
      },
      create: {
        employeeId,
        date: today,
        clockIn: clockInTime,
        isLate,
        latitude: clockInDto.latitude,
        longitude: clockInDto.longitude,
        location: clockInDto.location,
        deviceInfo: clockInDto.deviceInfo,
        ipAddress: clockInDto.ipAddress,
        photo: clockInDto.photo,
        status: 'PRESENT',
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    await this.logAudit(userId, 'CREATE', 'AttendanceRecord', attendance.id, null, {
      employeeId,
      clockIn: clockInTime,
    });

    return this.formatAttendanceResponse(attendance);
  }

  async clockOut(employeeId: string, clockOutDto: ClockOutDto, userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
    });

    if (!attendance || !attendance.clockIn) {
      throw new BadRequestException('Please clock in first');
    }

    if (attendance.clockOut) {
      throw new BadRequestException('Already clocked out today');
    }

    const clockOutTime = new Date();

    // Calculate work hours
    const workHours = this.calculateWorkHours(attendance.clockIn, clockOutTime);

    // Get employee's shift for break time
    const employeeShift = await this.getCurrentShift(employeeId);
    const breakDuration = employeeShift?.shift?.breakDuration || 0;

    // Deduct break time
    const adjustedWorkHours = Math.max(0, workHours - breakDuration / 60);

    // Check if early departure
    const isEarlyDeparture = await this.checkIfEarlyDeparture(
      clockOutTime,
      employeeShift,
    );

    // Calculate overtime
    const standardHours = 8; // Standard work hours per day
    const overtimeHours = Math.max(0, adjustedWorkHours - standardHours);

    // Update attendance record
    const updatedAttendance = await this.prisma.attendanceRecord.update({
      where: { id: attendance.id },
      data: {
        clockOut: clockOutTime,
        workHours: adjustedWorkHours,
        isEarlyDeparture,
        overtimeHours,
        status: this.determineStatus(adjustedWorkHours, attendance.isLate) as any,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    await this.logAudit(
      userId,
      'UPDATE',
      'AttendanceRecord',
      attendance.id,
      attendance,
      {
        clockOut: clockOutTime,
        workHours: adjustedWorkHours,
      },
    );

    return this.formatAttendanceResponse(updatedAttendance);
  }

  async getToday(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    if (!attendance) {
      return {
        date: today,
        clockIn: null,
        clockOut: null,
        workHours: 0,
        status: 'ABSENT',
        isLate: false,
        isEarlyDeparture: false,
        overtimeHours: 0,
      };
    }

    return this.formatAttendanceResponse(attendance);
  }

  async getAllToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        date: today,
      },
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
      },
      orderBy: {
        clockIn: 'asc',
      },
    });

    return {
      data: records.map((record) => this.formatAttendanceResponse(record)),
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      onLeave: records.filter((r) => r.status === 'LEAVE').length,
    };
  }

  async getAllHistory(query: AttendanceQueryDto) {
    const { startDate, endDate, page = 1, limit = 30 } = query;

    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.AttendanceRecordWhereInput = {
      ...(startDate && endDate && {
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      }),
    };

    const [records, total] = await Promise.all([
      this.prisma.attendanceRecord.findMany({
        where,
        skip,
        take,
        orderBy: { date: 'desc' },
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
        },
      }),
      this.prisma.attendanceRecord.count({ where }),
    ]);

    return {
      data: records.map((record) => this.formatAttendanceResponse(record)),
      total,
      page,
      limit,
    };
  }

  async getHistory(employeeId: string, query: AttendanceQueryDto) {
    const { startDate, endDate, page = 1, limit = 30 } = query;

    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.AttendanceRecordWhereInput = {
      employeeId,
      ...(startDate && endDate && {
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      }),
    };

    const [records, total] = await Promise.all([
      this.prisma.attendanceRecord.findMany({
        where,
        skip,
        take,
        orderBy: { date: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeCode: true,
            },
          },
        },
      }),
      this.prisma.attendanceRecord.count({ where }),
    ]);

    return {
      data: records.map((record) => this.formatAttendanceResponse(record)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMonthSummary(employeeId: string, month: string) {
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        employeeId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const presentDays = records.filter((r) => r.status === 'PRESENT').length;
    const absentDays = records.filter((r) => r.status === 'ABSENT').length;
    const leaveDays = records.filter((r) => r.status === 'LEAVE').length;
    const halfDays = records.filter((r) => r.status === 'HALF_DAY').length;
    const lateArrivals = records.filter((r) => r.isLate).length;
    const earlyDepartures = records.filter((r) => r.isEarlyDeparture).length;

    const totalWorkHours = records.reduce(
      (sum, r) => sum + (r.workHours ? Number(r.workHours) : 0),
      0,
    );
    const totalOvertimeHours = records.reduce(
      (sum, r) => sum + (r.overtimeHours ? Number(r.overtimeHours) : 0),
      0,
    );

    // Get working days (excluding weekends and holidays)
    const workingDays = this.getWorkingDays(startDate, endDate);

    return {
      month,
      workingDays,
      presentDays,
      absentDays,
      leaveDays,
      halfDays,
      lateArrivals,
      earlyDepartures,
      totalWorkHours: Number(totalWorkHours.toFixed(2)),
      totalOvertimeHours: Number(totalOvertimeHours.toFixed(2)),
      attendanceRate: ((presentDays / workingDays) * 100).toFixed(2) + '%',
    };
  }

  async manualEntry(
    employeeId: string,
    manualEntryDto: Omit<ManualEntryDto, 'employeeId'>,
    userId: string,
  ) {
    // Check permissions - only HR/Admin can do manual entry
    // This should be checked in the controller with guards

    const { date, clockIn, clockOut, status, notes } = manualEntryDto;

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // Check if record already exists
    const existing = await this.prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: attendanceDate,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Attendance record already exists for this date');
    }

    let workHours = 0;
    let overtimeHours = 0;

    if (clockIn && clockOut) {
      workHours = this.calculateWorkHours(new Date(clockIn), new Date(clockOut));
      const standardHours = 8;
      overtimeHours = Math.max(0, workHours - standardHours);
    }

    const attendance = await this.prisma.attendanceRecord.create({
      data: {
        employeeId,
        date: attendanceDate,
        clockIn: clockIn ? new Date(clockIn) : null,
        clockOut: clockOut ? new Date(clockOut) : null,
        workHours,
        overtimeHours,
        status: status || 'PRESENT',
        notes,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    await this.logAudit(userId, 'CREATE', 'AttendanceRecord', attendance.id, null, {
      employeeId,
      date: attendanceDate,
      manualEntry: true,
    });

    return this.formatAttendanceResponse(attendance);
  }

  async requestCorrection(
    attendanceId: string,
    employeeId: string,
    reason: string,
    userId: string,
  ) {
    const attendance = await this.prisma.attendanceRecord.findUnique({
      where: { id: attendanceId },
    });

    if (!attendance) {
      throw new NotFoundException('Attendance record not found');
    }

    if (attendance.employeeId !== employeeId) {
      throw new ForbiddenException('You can only request correction for your own attendance');
    }

    // Check if within 7 days
    const daysDiff = Math.floor(
      (new Date().getTime() - attendance.date.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysDiff > 7) {
      throw new BadRequestException(
        'Correction requests must be made within 7 days of the attendance date',
      );
    }

    // Create attendance exception
    const exception = await this.prisma.attendanceException.create({
      data: {
        employeeId,
        date: attendance.date,
        reason,
        isApproved: false,
      },
    });

    await this.logAudit(userId, 'CREATE', 'AttendanceException', exception.id, null, {
      attendanceId,
      reason,
    });

    return {
      message: 'Correction request submitted successfully',
      exceptionId: exception.id,
    };
  }

  // ============================================
  // REPORTS
  // ============================================

  async getDailyReport(date: string, departmentId?: string) {
    const reportDate = new Date(date);
    reportDate.setHours(0, 0, 0, 0);

    const where: Prisma.AttendanceRecordWhereInput = {
      date: reportDate,
      ...(departmentId && {
        employee: {
          departmentId,
        },
      }),
    };

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
            designation: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const onLeave = records.filter((r) => r.status === 'LEAVE').length;
    const late = records.filter((r) => r.isLate).length;

    return {
      date: reportDate,
      total: records.length,
      present,
      absent,
      onLeave,
      late,
      records: records.map((r) => this.formatAttendanceResponse(r)),
    };
  }

  async getMonthlyReport(month: string, departmentId?: string) {
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0);

    const where: Prisma.AttendanceRecordWhereInput = {
      date: {
        gte: startDate,
        lte: endDate,
      },
      ...(departmentId && {
        employee: {
          departmentId,
        },
      }),
    };

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    // Group by employee
    const employeeMap = new Map();

    records.forEach((record) => {
      const empId = record.employeeId;
      if (!employeeMap.has(empId)) {
        employeeMap.set(empId, {
          employee: record.employee,
          presentDays: 0,
          absentDays: 0,
          leaveDays: 0,
          totalWorkHours: 0,
          lateArrivals: 0,
        });
      }

      const summary = employeeMap.get(empId);
      if (record.status === 'PRESENT') summary.presentDays++;
      if (record.status === 'ABSENT') summary.absentDays++;
      if (record.status === 'LEAVE') summary.leaveDays++;
      summary.totalWorkHours += record.workHours ? Number(record.workHours) : 0;
      if (record.isLate) summary.lateArrivals++;
    });

    return {
      month,
      totalEmployees: employeeMap.size,
      summaries: Array.from(employeeMap.values()),
    };
  }

  async getLateArrivalsReport(startDate: string, endDate: string, departmentId?: string) {
    const where: Prisma.AttendanceRecordWhereInput = {
      isLate: true,
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
      ...(departmentId && {
        employee: {
          departmentId,
        },
      }),
    };

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return {
      startDate,
      endDate,
      total: records.length,
      records: records.map((r) => this.formatAttendanceResponse(r)),
    };
  }

  async getAbsentReport(startDate: string, endDate: string, departmentId?: string) {
    const where: Prisma.AttendanceRecordWhereInput = {
      status: 'ABSENT',
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
      ...(departmentId && {
        employee: {
          departmentId,
        },
      }),
    };

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return {
      startDate,
      endDate,
      total: records.length,
      records: records.map((r) => this.formatAttendanceResponse(r)),
    };
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private async getCurrentShift(employeeId: string) {
    const today = new Date();

    return await this.prisma.employeeShift.findFirst({
      where: {
        employeeId,
        startDate: { lte: today },
        OR: [
          { endDate: null },
          { endDate: { gte: today } },
        ],
        isActive: true,
      },
      include: {
        shift: true,
      },
      orderBy: { startDate: 'desc' },
    });
  }

  private async checkIfLate(clockInTime: Date, employeeShift: any): Promise<boolean> {
    if (!employeeShift?.shift) {
      return false;
    }

    const [hours, minutes] = employeeShift.shift.startTime.split(':').map(Number);
    const shiftStartTime = new Date(clockInTime);
    shiftStartTime.setHours(hours, minutes, 0, 0);

    const gracePeriod = employeeShift.shift.gracePeriod || 0;
    const lateThreshold = new Date(shiftStartTime.getTime() + gracePeriod * 60000);

    return clockInTime > lateThreshold;
  }

  private async checkIfEarlyDeparture(
    clockOutTime: Date,
    employeeShift: any,
  ): Promise<boolean> {
    if (!employeeShift?.shift) {
      return false;
    }

    const [hours, minutes] = employeeShift.shift.endTime.split(':').map(Number);
    const shiftEndTime = new Date(clockOutTime);
    shiftEndTime.setHours(hours, minutes, 0, 0);

    // Allow 30 minutes early departure
    const earlyThreshold = new Date(shiftEndTime.getTime() - 30 * 60000);

    return clockOutTime < earlyThreshold;
  }

  private calculateWorkHours(clockIn: Date, clockOut: Date): number {
    const diffMs = clockOut.getTime() - clockIn.getTime();
    return diffMs / (1000 * 60 * 60); // Convert to hours
  }

  private determineStatus(workHours: number, isLate: boolean): 'PRESENT' | 'HALF_DAY' | 'ABSENT' {
    if (workHours >= 8) {
      return 'PRESENT';
    } else if (workHours >= 4) {
      return 'HALF_DAY';
    } else {
      return 'ABSENT';
    }
  }

  private getWorkingDays(startDate: Date, endDate: Date): number {
    let count = 0;
    const current = new Date(startDate);

    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        // Not Sunday (0) or Saturday (6)
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  }

  private formatAttendanceResponse(attendance: any) {
    return {
      id: attendance.id,
      employeeId: attendance.employeeId,
      employee: attendance.employee
        ? {
            id: attendance.employee.id,
            name: `${attendance.employee.firstName} ${attendance.employee.lastName}`,
            employeeCode: attendance.employee.employeeCode,
          }
        : null,
      date: attendance.date,
      clockIn: attendance.clockIn,
      clockOut: attendance.clockOut,
      workHours: attendance.workHours ? Number(attendance.workHours) : 0,
      status: attendance.status,
      isLate: attendance.isLate,
      isEarlyDeparture: attendance.isEarlyDeparture,
      overtimeHours: attendance.overtimeHours
        ? Number(attendance.overtimeHours)
        : 0,
      location: attendance.location
        ? {
            latitude: attendance.latitude
              ? Number(attendance.latitude)
              : null,
            longitude: attendance.longitude
              ? Number(attendance.longitude)
              : null,
            address: attendance.location,
          }
        : null,
      notes: attendance.notes,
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

