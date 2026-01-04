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
import { HolidaysService } from './holidays.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Holidays')
@Controller('holidays')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('holiday:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create a new holiday (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Holiday created successfully' })
  async create(
    @Body() createHolidayDto: CreateHolidayDto,
    @CurrentUser() user: any,
  ) {
    return this.holidaysService.create(createHolidayDto, user.id);
  }

  @Get()
  @Permissions('holiday:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all holidays' })
  @ApiResponse({ status: 200, description: 'Holidays retrieved successfully' })
  async findAll(@Query('year') year?: number) {
    return this.holidaysService.findAll(year ? parseInt(year.toString()) : undefined);
  }

  @Get('upcoming')
  @Permissions('holiday:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get upcoming holidays' })
  @ApiResponse({ status: 200, description: 'Upcoming holidays retrieved successfully' })
  async findUpcoming(@Query('days') days?: number) {
    return this.holidaysService.findUpcoming(days ? parseInt(days.toString()) : 30);
  }

  @Get(':id')
  @Permissions('holiday:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get holiday by ID' })
  @ApiResponse({ status: 200, description: 'Holiday retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async findOne(@Param('id') id: string) {
    return this.holidaysService.findOne(id);
  }

  @Patch(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('holiday:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update holiday (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Holiday updated successfully' })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async update(
    @Param('id') id: string,
    @Body() updateHolidayDto: UpdateHolidayDto,
    @CurrentUser() user: any,
  ) {
    return this.holidaysService.update(id, updateHolidayDto, user.id);
  }

  @Delete(':id')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('holiday:delete')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Delete holiday (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Holiday deleted successfully' })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.holidaysService.remove(id, user.id);
  }
}

