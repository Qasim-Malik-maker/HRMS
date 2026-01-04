import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LeavesService } from './leaves.service';
import {
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  ApproveLeaveDto,
  RejectLeaveDto,
  LeaveQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Leaves')
@Controller('leaves')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeavesController {
  constructor(
    private readonly leavesService: LeavesService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  @Permissions('leave:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Apply for leave' })
  @ApiResponse({ status: 201, description: 'Leave request created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error or insufficient balance' })
  async create(
    @Body() createLeaveRequestDto: CreateLeaveRequestDto,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.create(employee.id, createLeaveRequestDto, user.id);
  }

  @Get()
  @Permissions('leave:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get my leave requests' })
  @ApiResponse({ status: 200, description: 'Leave requests retrieved successfully' })
  async findAll(@Query() query: LeaveQueryDto, @CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.findAll(employee.id, query);
  }

  @Get('balance')
  @Permissions('leave:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get my leave balance' })
  @ApiResponse({ status: 200, description: 'Leave balance retrieved successfully' })
  async getBalance(@CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.getBalance(employee.id);
  }

  @Get('pending-approvals')
  @Roles('MANAGER', 'HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave:approve')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get leaves pending my approval' })
  @ApiResponse({ status: 200, description: 'Pending approvals retrieved successfully' })
  async getPendingApprovals(@CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.getPendingApprovals(employee.id);
  }

  @Get('team')
  @Roles('MANAGER', 'HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get team leaves (for managers)' })
  @ApiResponse({ status: 200, description: 'Team leaves retrieved successfully' })
  async getTeamLeaves(@Query() query: LeaveQueryDto, @CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.getTeamLeaves(employee.id, query);
  }

  @Get(':id')
  @Permissions('leave:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get leave request by ID' })
  @ApiResponse({ status: 200, description: 'Leave request retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Leave request not found' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.findOne(id, employee.id);
  }

  @Patch(':id')
  @Permissions('leave:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update leave request (only if pending)' })
  @ApiResponse({ status: 200, description: 'Leave request updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update non-pending request' })
  async update(
    @Param('id') id: string,
    @Body() updateLeaveRequestDto: UpdateLeaveRequestDto,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.update(id, employee.id, updateLeaveRequestDto, user.id);
  }

  @Delete(':id')
  @Permissions('leave:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Cancel leave request' })
  @ApiResponse({ status: 200, description: 'Leave request cancelled successfully' })
  async cancel(@Param('id') id: string, @CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.cancel(id, employee.id, user.id);
  }

  @Post(':id/approve')
  @Roles('MANAGER', 'HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave:approve')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Approve leave request' })
  @ApiResponse({ status: 200, description: 'Leave request approved successfully' })
  @ApiResponse({ status: 400, description: 'No pending approval found' })
  async approve(
    @Param('id') id: string,
    @Body() approveLeaveDto: ApproveLeaveDto,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.approveLeave(id, employee.id, approveLeaveDto);
  }

  @Post(':id/reject')
  @Roles('MANAGER', 'HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave:approve')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Reject leave request' })
  @ApiResponse({ status: 200, description: 'Leave request rejected successfully' })
  @ApiResponse({ status: 400, description: 'No pending approval found' })
  async reject(
    @Param('id') id: string,
    @Body() rejectLeaveDto: RejectLeaveDto,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.leavesService.rejectLeave(id, employee.id, rejectLeaveDto);
  }

  private async getEmployeeFromUser(userId: string) {
    const employee = await this.prisma.employee.findFirst({
      where: { userId, deletedAt: null },
    });

    if (!employee) {
      throw new Error('Employee not found for this user');
    }

    return employee;
  }
}

