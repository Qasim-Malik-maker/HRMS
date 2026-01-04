import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalEmployees,
      activeEmployees,
      presentToday,
      absentToday,
      pendingLeaves,
      totalDepartments,
      monthlyPayroll,
    ] = await Promise.all([
      this.prisma.employee.count(),
      this.prisma.employee.count({
        where: { status: 'ACTIVE' },
      }),
      this.prisma.attendanceRecord.count({
        where: {
          date: today,
          status: 'PRESENT',
        },
      }),
      this.prisma.attendanceRecord.count({
        where: {
          date: today,
          status: 'ABSENT',
        },
      }),
      this.prisma.leaveRequest.count({
        where: {
          status: 'PENDING',
        },
      }),
      this.prisma.department.count({
        where: { isActive: true },
      }),
      this.prisma.payslip.aggregate({
        where: {
          month: {
            startsWith: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
          },
        },
        _sum: {
          netSalary: true,
        },
      }),
    ]);

    // Calculate attendance rate
    const totalToday = presentToday + absentToday;
    const attendanceRate = totalToday > 0 ? (presentToday / totalToday) * 100 : 0;

    return {
      totalEmployees,
      activeEmployees,
      presentToday,
      absentToday,
      pendingLeaves,
      totalDepartments,
      monthlyPayroll: monthlyPayroll._sum.netSalary
        ? Number(monthlyPayroll._sum.netSalary)
        : 0,
      attendanceRate: Number(attendanceRate.toFixed(2)),
    };
  }

  async getAttendanceTrend(days: number = 30) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        date: true,
        status: true,
      },
    });

    // Group by date
    const grouped = records.reduce((acc, record) => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = { present: 0, absent: 0, onLeave: 0 };
      }
      if (record.status === 'PRESENT') acc[dateKey].present++;
      else if (record.status === 'ABSENT') acc[dateKey].absent++;
      else if (record.status === 'LEAVE') acc[dateKey].onLeave++;
      return acc;
    }, {} as Record<string, { present: number; absent: number; onLeave: number }>);

    // Convert to array and fill missing dates
    const result = [];
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateKey = date.toISOString().split('T')[0];
      result.push({
        date: dateKey,
        present: grouped[dateKey]?.present || 0,
        absent: grouped[dateKey]?.absent || 0,
        onLeave: grouped[dateKey]?.onLeave || 0,
      });
    }

    return result;
  }

  async getDepartmentStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const departments = await this.prisma.department.findMany({
      where: { isActive: true },
      include: {
        employees: {
          where: { status: 'ACTIVE' },
          include: {
            attendance: {
              where: {
                date: today,
              },
            },
          },
        },
      },
    });

    return departments.map((dept) => {
      const employeeCount = dept.employees?.length || 0;
      const presentCount = dept.employees?.filter(
        (emp) => emp.attendance[0]?.status === 'PRESENT'
      ).length;
      const attendanceRate =
        employeeCount > 0 ? (presentCount / employeeCount) * 100 : 0;

      return {
        id: dept.id,
        name: dept.name,
        employeeCount,
        presentCount,
        attendanceRate: Number(attendanceRate.toFixed(2)),
      };
    });
  }

  async getRecentActivity(limit: number = 10) {
    const activities = await this.prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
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
        },
      },
    });

    return activities.map((activity) => ({
      id: activity.id,
      type: `${activity.entity}_${activity.action}`,
      description: this.formatActivityDescription(activity),
      timestamp: activity.createdAt.toISOString(),
      user: activity.user?.employee
        ? {
            name: `${activity.user.employee.firstName} ${activity.user.employee.lastName}`,
            employeeCode: activity.user.employee.employeeCode,
          }
        : undefined,
    }));
  }

  private formatActivityDescription(activity: any): string {
    const entity = activity.entity;
    const action = activity.action;

    switch (`${entity}_${action}`) {
      case 'Employee_CREATE':
        return 'New employee created';
      case 'LeaveRequest_CREATE':
        return 'Leave request submitted';
      case 'AttendanceRecord_CREATE':
        return 'Attendance clocked in';
      case 'Payroll_CREATE':
        return 'Payroll processed';
      case 'LeaveRequest_UPDATE':
        if (activity.newValues?.status === 'APPROVED') {
          return 'Leave request approved';
        } else if (activity.newValues?.status === 'REJECTED') {
          return 'Leave request rejected';
        }
        return 'Leave request updated';
      default:
        return `${action} ${entity}`;
    }
  }
}

