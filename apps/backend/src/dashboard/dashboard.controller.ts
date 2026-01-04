import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @Permissions('dashboard:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('attendance-trend')
  @Permissions('dashboard:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get attendance trend' })
  @ApiResponse({ status: 200, description: 'Trend data retrieved successfully' })
  async getAttendanceTrend(@Query('days') days?: number) {
    return this.dashboardService.getAttendanceTrend(
      days ? parseInt(days.toString()) : 30
    );
  }

  @Get('department-stats')
  @Permissions('dashboard:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get department statistics' })
  @ApiResponse({ status: 200, description: 'Department stats retrieved successfully' })
  async getDepartmentStats() {
    return this.dashboardService.getDepartmentStats();
  }

  @Get('recent-activity')
  @Permissions('dashboard:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get recent activity' })
  @ApiResponse({ status: 200, description: 'Recent activity retrieved successfully' })
  async getRecentActivity(@Query('limit') limit?: number) {
    return this.dashboardService.getRecentActivity(
      limit ? parseInt(limit.toString()) : 10
    );
  }
}

