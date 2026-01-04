import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  ClockInDto,
  ClockOutDto,
  ManualEntryDto,
  AttendanceQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Attendance')
@Controller('attendance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('clock-in')
  @Permissions('attendance:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Clock in for the day' })
  @ApiResponse({ status: 201, description: 'Clocked in successfully' })
  @ApiResponse({ status: 400, description: 'Already clocked in' })
  async clockIn(
    @Body() clockInDto: ClockInDto,
    @CurrentUser() user: any,
  ) {
    // Get employee ID from user
    const employee = await this.getEmployeeFromUser(user.id);
    return this.attendanceService.clockIn(employee.id, clockInDto, user.id);
  }

  @Post('clock-out')
  @Permissions('attendance:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Clock out for the day' })
  @ApiResponse({ status: 200, description: 'Clocked out successfully' })
  @ApiResponse({ status: 400, description: 'Please clock in first' })
  async clockOut(
    @Body() clockOutDto: ClockOutDto,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.attendanceService.clockOut(employee.id, clockOutDto, user.id);
  }

  @Get('today')
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: "Get today's attendance" })
  @ApiResponse({ status: 200, description: 'Attendance retrieved successfully' })
  async getToday(@CurrentUser() user: any) {
    // For admin/HR users without employee record, return all attendance
    const userRoles = Array.isArray(user.roles) 
      ? user.roles.map((r: any) => typeof r === 'string' ? r : (r.name || r))
      : (user.role ? [user.role] : []);
    const isAdmin = userRoles.some((r: string) => r.toUpperCase() === 'ADMIN' || r.toUpperCase() === 'HR');
    
    if (isAdmin) {
      // Return all attendance for today for admin/HR users
      return this.attendanceService.getAllToday();
    }
    
    // For regular employees, get their own attendance
    try {
      const employee = await this.getEmployeeFromUser(user.id);
      return this.attendanceService.getToday(employee.id);
    } catch (error) {
      // If no employee record, return empty result
      return {
        date: new Date(),
        clockIn: null,
        clockOut: null,
        workHours: 0,
        status: 'ABSENT',
        isLate: false,
        isEarlyDeparture: false,
        overtimeHours: 0,
      };
    }
  }

  @Get('history')
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get attendance history' })
  @ApiResponse({ status: 200, description: 'History retrieved successfully' })
  async getHistory(
    @Query() query: AttendanceQueryDto,
    @CurrentUser() user: any,
  ) {
    // For admin/HR users, return all attendance history
    const userRoles = Array.isArray(user.roles) 
      ? user.roles.map((r: any) => typeof r === 'string' ? r : (r.name || r))
      : (user.role ? [user.role] : []);
    const isAdmin = userRoles.some((r: string) => r.toUpperCase() === 'ADMIN' || r.toUpperCase() === 'HR');
    
    if (isAdmin) {
      // Return all attendance history for admin/HR users
      return this.attendanceService.getAllHistory(query);
    }
    
    // For regular employees, get their own history
    try {
      const employee = await this.getEmployeeFromUser(user.id);
      return this.attendanceService.getHistory(employee.id, query);
    } catch (error) {
      // If no employee record, return empty result
      return {
        data: [],
        total: 0,
        page: query.page || 1,
        limit: query.limit || 30,
      };
    }
  }

  @Get('summary/:month')
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get monthly attendance summary' })
  @ApiResponse({ status: 200, description: 'Summary retrieved successfully' })
  async getMonthSummary(
    @Param('month') month: string,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.attendanceService.getMonthSummary(employee.id, month);
  }

  @Post('manual-entry/:employeeId')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('attendance:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Manual attendance entry (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Entry created successfully' })
  async manualEntry(
    @Param('employeeId') employeeId: string,
    @Body() manualEntryDto: ManualEntryDto,
    @CurrentUser() user: any,
  ) {
    return this.attendanceService.manualEntry(employeeId, manualEntryDto, user.id);
  }

  @Post(':id/correction')
  @Permissions('attendance:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Request attendance correction' })
  @ApiResponse({ status: 200, description: 'Correction request submitted' })
  async requestCorrection(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.attendanceService.requestCorrection(id, employee.id, reason, user.id);
  }

  // ============================================
  // REPORTS (HR/Admin only)
  // ============================================

  @Get('reports/daily')
  @Roles('HR', 'ADMIN', 'MANAGER')
  @UseGuards(RolesGuard)
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get daily attendance report' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully' })
  async getDailyReport(
    @Query('date') date: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.attendanceService.getDailyReport(date, departmentId);
  }

  @Get('reports/monthly')
  @Roles('HR', 'ADMIN', 'MANAGER')
  @UseGuards(RolesGuard)
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get monthly attendance report' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully' })
  async getMonthlyReport(
    @Query('month') month: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.attendanceService.getMonthlyReport(month, departmentId);
  }

  @Get('reports/late-arrivals')
  @Roles('HR', 'ADMIN', 'MANAGER')
  @UseGuards(RolesGuard)
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get late arrivals report' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully' })
  async getLateArrivalsReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.attendanceService.getLateArrivalsReport(
      startDate,
      endDate,
      departmentId,
    );
  }

  @Get('reports/absent')
  @Roles('HR', 'ADMIN', 'MANAGER')
  @UseGuards(RolesGuard)
  @Permissions('attendance:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get absent employees report' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully' })
  async getAbsentReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.attendanceService.getAbsentReport(
      startDate,
      endDate,
      departmentId,
    );
  }

  private async getEmployeeFromUser(userId: string) {
    const employee = await this.prisma.employee.findFirst({
      where: { userId },
    });

    if (!employee) {
      throw new Error('Employee not found for this user');
    }

    return employee;
  }
}

