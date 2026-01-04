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
import { DepartmentsService } from './departments.service';
import {
  CreateDepartmentDto,
  UpdateDepartmentDto,
  CreateDesignationDto,
  UpdateDesignationDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Departments & Organization')
@Controller('departments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  // ============================================
  // DEPARTMENT ENDPOINTS
  // ============================================

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('department:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create a new department' })
  @ApiResponse({ status: 201, description: 'Department created successfully' })
  async create(
    @Body() createDepartmentDto: CreateDepartmentDto,
    @CurrentUser() user: any,
  ) {
    return this.departmentsService.create(createDepartmentDto, user.id);
  }

  @Get()
  @Permissions('department:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all departments' })
  @ApiResponse({ status: 200, description: 'Departments retrieved successfully' })
  async findAll(@Query('companyId') companyId?: string) {
    return this.departmentsService.findAll(companyId);
  }

  @Get(':id')
  @Permissions('department:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get department by ID' })
  @ApiResponse({ status: 200, description: 'Department retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  async findOne(@Param('id') id: string) {
    return this.departmentsService.findOne(id);
  }

  @Patch(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('department:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update department' })
  @ApiResponse({ status: 200, description: 'Department updated successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  async update(
    @Param('id') id: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
    @CurrentUser() user: any,
  ) {
    return this.departmentsService.update(id, updateDepartmentDto, user.id);
  }

  @Delete(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('department:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete department (soft delete)' })
  @ApiResponse({ status: 200, description: 'Department deleted successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.departmentsService.remove(id, user.id);
  }

  @Get(':id/employees')
  @Permissions('department:read', 'employee:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all employees in a department' })
  @ApiResponse({ status: 200, description: 'Employees retrieved successfully' })
  async getEmployees(@Param('id') id: string) {
    return this.departmentsService.getEmployees(id);
  }

  // ============================================
  // DESIGNATION ENDPOINTS
  // ============================================

  @Post('designations')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('designation:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create a new designation' })
  @ApiResponse({ status: 201, description: 'Designation created successfully' })
  async createDesignation(
    @Body() createDesignationDto: CreateDesignationDto,
    @CurrentUser() user: any,
  ) {
    return this.departmentsService.createDesignation(
      createDesignationDto,
      user.id,
    );
  }

  @Get('designations')
  @Permissions('designation:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all designations' })
  @ApiResponse({ status: 200, description: 'Designations retrieved successfully' })
  async findAllDesignations(@Query('departmentId') departmentId?: string) {
    return this.departmentsService.findAllDesignations(departmentId);
  }

  @Get('designations/:id')
  @Permissions('designation:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get designation by ID' })
  @ApiResponse({ status: 200, description: 'Designation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Designation not found' })
  async findOneDesignation(@Param('id') id: string) {
    return this.departmentsService.findOneDesignation(id);
  }

  @Patch('designations/:id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('designation:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update designation' })
  @ApiResponse({ status: 200, description: 'Designation updated successfully' })
  @ApiResponse({ status: 404, description: 'Designation not found' })
  async updateDesignation(
    @Param('id') id: string,
    @Body() updateDesignationDto: UpdateDesignationDto,
    @CurrentUser() user: any,
  ) {
    return this.departmentsService.updateDesignation(
      id,
      updateDesignationDto,
      user.id,
    );
  }

  @Delete('designations/:id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('designation:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete designation (soft delete)' })
  @ApiResponse({ status: 200, description: 'Designation deleted successfully' })
  @ApiResponse({ status: 404, description: 'Designation not found' })
  async removeDesignation(@Param('id') id: string, @CurrentUser() user: any) {
    return this.departmentsService.removeDesignation(id, user.id);
  }

  // ============================================
  // ORGANIZATION HIERARCHY ENDPOINTS
  // ============================================

  @Get('organization/hierarchy')
  @Permissions('organization:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get organization hierarchy (tree structure)' })
  @ApiResponse({ status: 200, description: 'Hierarchy retrieved successfully' })
  async getHierarchy(@Query('companyId') companyId?: string) {
    return this.departmentsService.getHierarchy(companyId);
  }

  @Get('organization/chart')
  @Permissions('organization:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get organization chart (employee hierarchy)' })
  @ApiResponse({ status: 200, description: 'Org chart retrieved successfully' })
  async getOrgChart(@Query('companyId') companyId?: string) {
    return this.departmentsService.getOrgChart(companyId);
  }
}

