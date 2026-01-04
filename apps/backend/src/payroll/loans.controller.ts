import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LoansService } from './loans.service';
import {
  CreateLoanDto,
  UpdateLoanDto,
  ApproveLoanDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Loans')
@Controller('loans')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LoansController {
  constructor(
    private readonly loansService: LoansService,
    private readonly prisma: PrismaService,
  ) {}

  @Post(':employeeId')
  @Permissions('loan:create')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Apply for loan' })
  @ApiResponse({ status: 201, description: 'Loan application created successfully' })
  async create(
    @Param('employeeId') employeeId: string,
    @Body() createLoanDto: CreateLoanDto,
    @CurrentUser() user: any,
  ) {
    // Verify employee belongs to user
    const employee = await this.getEmployeeFromUser(user.id);
    if (employee.id !== employeeId) {
      throw new Error('You can only apply for loans for yourself');
    }
    return this.loansService.create(employeeId, createLoanDto, user.id);
  }

  @Get()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('loan:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get all loans (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Loans retrieved successfully' })
  async findAll() {
    return this.loansService.findAll();
  }

  @Get('my-loans')
  @Permissions('loan:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get my loans' })
  @ApiResponse({ status: 200, description: 'Loans retrieved successfully' })
  async getMyLoans(@CurrentUser() user: any) {
    const employee = await this.getEmployeeFromUser(user.id);
    return this.loansService.findAll(employee.id);
  }

  @Get(':id')
  @Permissions('loan:read')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Get loan by ID' })
  @ApiResponse({ status: 200, description: 'Loan retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Loan not found' })
  async findOne(@Param('id') id: string) {
    return this.loansService.findOne(id);
  }

  @Patch(':id')
  @Permissions('loan:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Update loan (only if pending)' })
  @ApiResponse({ status: 200, description: 'Loan updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update non-pending loan' })
  async update(
    @Param('id') id: string,
    @Body() updateLoanDto: UpdateLoanDto,
    @CurrentUser() user: any,
  ) {
    return this.loansService.update(id, updateLoanDto, user.id);
  }

  @Post(':id/approve')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('loan:approve')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Approve loan (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Loan approved successfully' })
  @ApiResponse({ status: 400, description: 'Loan is not pending approval' })
  async approve(
    @Param('id') id: string,
    @Body() approveLoanDto: ApproveLoanDto,
    @CurrentUser() user: any,
  ) {
    return this.loansService.approve(id, approveLoanDto, user.id);
  }

  @Post(':id/reject')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('loan:approve')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Reject loan (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Loan rejected successfully' })
  @ApiResponse({ status: 400, description: 'Loan is not pending approval' })
  async reject(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser() user: any,
  ) {
    return this.loansService.reject(id, reason, user.id);
  }

  @Post('repayments/:repaymentId/record')
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  @Permissions('loan:update')
  @UseGuards(PermissionsGuard)
  @ApiOperation({ summary: 'Record loan repayment (HR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Repayment recorded successfully' })
  async recordRepayment(
    @Param('repaymentId') repaymentId: string,
    @Body('amount') amount: number,
    @Body('paymentDate') paymentDate: string,
    @CurrentUser() user: any,
  ) {
    return this.loansService.recordRepayment(
      repaymentId,
      amount,
      new Date(paymentDate),
      user.id,
    );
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

