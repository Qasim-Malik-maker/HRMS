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
import { ShiftsService } from './shifts.service';
import {
  CreateShiftDto,
  UpdateShiftDto,
  AssignShiftDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Shifts')
@Controller('shifts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('shift:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create a new shift' })
  @ApiResponse({ status: 201, description: 'Shift created successfully' })
  async create(
    @Body() createShiftDto: CreateShiftDto,
    @CurrentUser() user: any,
  ) {
    return this.shiftsService.create(createShiftDto, user.id);
  }

  @Get()
  @Permissions('shift:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all shifts' })
  @ApiResponse({ status: 200, description: 'Shifts retrieved successfully' })
  async findAll() {
    return this.shiftsService.findAll();
  }

  @Get(':id')
  @Permissions('shift:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get shift by ID' })
  @ApiResponse({ status: 200, description: 'Shift retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Shift not found' })
  async findOne(@Param('id') id: string) {
    return this.shiftsService.findOne(id);
  }

  @Patch(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('shift:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update shift' })
  @ApiResponse({ status: 200, description: 'Shift updated successfully' })
  @ApiResponse({ status: 404, description: 'Shift not found' })
  async update(
    @Param('id') id: string,
    @Body() updateShiftDto: UpdateShiftDto,
    @CurrentUser() user: any,
  ) {
    return this.shiftsService.update(id, updateShiftDto, user.id);
  }

  @Delete(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('shift:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete shift (soft delete)' })
  @ApiResponse({ status: 200, description: 'Shift deleted successfully' })
  @ApiResponse({ status: 404, description: 'Shift not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.shiftsService.remove(id, user.id);
  }

  @Post('assign')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('shift:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Assign shift to employees' })
  @ApiResponse({ status: 200, description: 'Shift assigned successfully' })
  async assignShift(
    @Body() assignShiftDto: AssignShiftDto,
    @CurrentUser() user: any,
  ) {
    return this.shiftsService.assignShift(assignShiftDto, user.id);
  }
}

