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
import { PayrollService } from './payroll.service';
import {
  ProcessPayrollDto,
  CreatePayrollDto,
  PayrollQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Payroll')
@Controller('payroll')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PayrollController {
  constructor(
    private readonly payrollService: PayrollService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('process')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('payroll:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Process payroll for employees (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Payroll processed successfully' })
  async processPayroll(
    @Body() processPayrollDto: ProcessPayrollDto,
    @CurrentUser() user: any,
  ) {
    return this.payrollService.processPayroll(processPayrollDto, user.id);
  }

  @Post()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('payroll:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Create payroll record (HR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Payroll created successfully' })
  async create(
    @Body() createPayrollDto: CreatePayrollDto,
    @CurrentUser() user: any,
  ) {
    return this.payrollService.create(createPayrollDto, user.id);
  }

  @Get()
  @Roles('HR', 'ADMIN', 'MANAGER')
  @UseGuards(RolesGuard)
  @Permissions('payroll:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all payroll records' })
  @ApiResponse({ status: 200, description: 'Payroll records retrieved successfully' })
  async findAll(@Query() query: PayrollQueryDto) {
    return this.payrollService.findAll(query);
  }

  @Get('my-payrolls')
  @Permissions('payroll:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get my payroll records' })
  @ApiResponse({ status: 200, description: 'Payroll records retrieved successfully' })
  async getMyPayrolls(
    @Query('year') year: number,
    @CurrentUser() user: any,
  ) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.payrollService.getEmployeePayrolls(
      employee.id,
      year ? parseInt(year.toString()) : undefined,
    );
  }

  @Get(':id')
  @Permissions('payroll:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get payroll by ID' })
  @ApiResponse({ status: 200, description: 'Payroll retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payroll not found' })
  async findOne(@Param('id') id: string) {
    return this.payrollService.findOne(id);
  }

  @Get(':id/payslip')
  @Permissions('payroll:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Generate payslip PDF' })
  @ApiResponse({ status: 200, description: 'Payslip generated successfully' })
  async generatePayslip(@Param('id') id: string) {
    const payslipUrl = await this.payrollService.generatePayslip(id);
    return { payslipUrl };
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

