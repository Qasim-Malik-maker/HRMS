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
import { SalaryComponentsService } from './salary-components.service';
import {
  CreateSalaryComponentDto,
  UpdateSalaryComponentDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Salary Components')
@Controller('salary-components')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SalaryComponentsController {
  constructor(
    private readonly salaryComponentsService: SalaryComponentsService,
  ) {}

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('salary-component:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create salary component (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Salary component created successfully' })
  async create(
    @Body() createSalaryComponentDto: CreateSalaryComponentDto,
    @CurrentUser() user: any,
  ) {
    return this.salaryComponentsService.createComponent(
      createSalaryComponentDto,
      user.id,
    );
  }

  @Get()
  @Permissions('salary-component:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all salary components' })
  @ApiResponse({ status: 200, description: 'Salary components retrieved successfully' })
  async findAll() {
    return this.salaryComponentsService.findAll();
  }

  @Get(':id')
  @Permissions('salary-component:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get salary component by ID' })
  @ApiResponse({ status: 200, description: 'Salary component retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Salary component not found' })
  async findOne(@Param('id') id: string) {
    return this.salaryComponentsService.findOne(id);
  }

  @Patch(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('salary-component:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update salary component (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Salary component updated successfully' })
  @ApiResponse({ status: 404, description: 'Salary component not found' })
  async update(
    @Param('id') id: string,
    @Body() updateSalaryComponentDto: UpdateSalaryComponentDto,
    @CurrentUser() user: any,
  ) {
    return this.salaryComponentsService.update(
      id,
      updateSalaryComponentDto,
      user.id,
    );
  }

  @Delete(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('salary-component:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete salary component (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Salary component deleted successfully' })
  @ApiResponse({ status: 404, description: 'Salary component not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.salaryComponentsService.remove(id, user.id);
  }

  @Post(':componentId/assign/:employeeId')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('salary-component:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Assign salary component to employee (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Component assigned successfully' })
  async assignToEmployee(
    @Param('componentId') componentId: string,
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: any,
  ) {
    return this.salaryComponentsService.assignToEmployee(
      employeeId,
      componentId,
      user.id,
    );
  }

  @Delete(':componentId/remove/:employeeId')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('salary-component:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Remove salary component from employee (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Component removed successfully' })
  async removeFromEmployee(
    @Param('componentId') componentId: string,
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: any,
  ) {
    return this.salaryComponentsService.removeFromEmployee(
      employeeId,
      componentId,
      user.id,
    );
  }
}

