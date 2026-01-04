import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LeaveTypesService } from './leave-types.service';
import { CreateLeaveTypeDto, UpdateLeaveTypeDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Leave Types')
@Controller('leave-types')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeaveTypesController {
  constructor(private readonly leaveTypesService: LeaveTypesService) {}

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave-type:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create a new leave type (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Leave type created successfully' })
  async create(
    @Body() createLeaveTypeDto: CreateLeaveTypeDto,
    @CurrentUser() user: any,
  ) {
    return this.leaveTypesService.create(createLeaveTypeDto, user.id);
  }

  @Get()
  @Permissions('leave-type:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all leave types' })
  @ApiResponse({ status: 200, description: 'Leave types retrieved successfully' })
  async findAll() {
    return this.leaveTypesService.findAll();
  }

  @Get(':id')
  @Permissions('leave-type:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get leave type by ID' })
  @ApiResponse({ status: 200, description: 'Leave type retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Leave type not found' })
  async findOne(@Param('id') id: string) {
    return this.leaveTypesService.findOne(id);
  }

  @Patch(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave-type:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update leave type (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Leave type updated successfully' })
  @ApiResponse({ status: 404, description: 'Leave type not found' })
  async update(
    @Param('id') id: string,
    @Body() updateLeaveTypeDto: UpdateLeaveTypeDto,
    @CurrentUser() user: any,
  ) {
    return this.leaveTypesService.update(id, updateLeaveTypeDto, user.id);
  }

  @Delete(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('leave-type:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete leave type (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Leave type deleted successfully' })
  @ApiResponse({ status: 404, description: 'Leave type not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leaveTypesService.remove(id, user.id);
  }
}

