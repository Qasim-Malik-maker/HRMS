import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../common/services/email.service';
import {
  ProcessPayrollDto,
  CreatePayrollDto,
  PayrollQueryDto,
} from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PayrollService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async processPayroll(
    processPayrollDto: ProcessPayrollDto,
    userId: string,
  ) {
    const { employeeIds, month, year } = processPayrollDto;

    const payrollPeriod = `${year}-${String(month).padStart(2, '0')}`;

    // Check if payroll already processed
    const existing = await this.prisma.payslip.findFirst({
      where: {
        employeeId: { in: employeeIds },
        month: payrollPeriod,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Payroll already processed for employee ${existing.employeeId} for ${payrollPeriod}`,
      );
    }

    const payrolls = [];

    for (const employeeId of employeeIds) {
      const payroll = await this.calculatePayroll(employeeId, month, year);
      payrolls.push(payroll);
    }

    await this.logAudit(userId, 'CREATE', 'Payroll', 'bulk', null, {
      employeeIds,
      month,
      year,
      count: payrolls.length,
    });

    return {
      message: `Payroll processed for ${payrolls.length} employees`,
      payrolls,
    };
  }

  async calculatePayroll(employeeId: string, month: number, year: number) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        designation: true,
        department: true,
        salary: true,
        salaryComponents: {
          where: { isActive: true },
          include: {
            component: true,
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Get base salary
    const baseSalary = employee.salary ? Number(employee.salary.grossSalary) : 0;

    // Calculate allowances
    const allowances = await this.calculateAllowances(
      employeeId,
      baseSalary,
      month,
      year,
    );

    // Calculate deductions
    const deductions = await this.calculateDeductions(
      employeeId,
      baseSalary,
      month,
      year,
    );

    // Calculate gross salary
    const grossSalary = baseSalary + allowances.total - deductions.total;

    // Calculate tax
    const tax = await this.calculateTax(grossSalary, employeeId, year);

    // Calculate net salary
    const netSalary = grossSalary - tax.total;

    // Get attendance days
    const attendanceDays = await this.getAttendanceDays(employeeId, month, year);

    // Get working days
    const workingDays = this.getWorkingDays(month, year);

    // Pro-rate if not full month
    const proratedFactor = attendanceDays / workingDays;
    const finalNetSalary = netSalary * proratedFactor;

    return {
      employeeId,
      employee: {
        id: employee.id,
        name: `${employee.firstName} ${employee.lastName}`,
        employeeCode: employee.employeeCode,
      },
      month,
      year,
      baseSalary,
      allowances,
      deductions,
      grossSalary,
      tax,
      netSalary: finalNetSalary,
      attendanceDays,
      workingDays,
      proratedFactor,
    };
  }

  async create(createPayrollDto: CreatePayrollDto, userId: string) {
    const { employeeId, month, year, ...data } = createPayrollDto;

    const payrollMonth = new Date(year, month - 1, 1);

    // Check if already exists
    const payrollPeriod = `${year}-${String(month).padStart(2, '0')}`;
    const existing = await this.prisma.payslip.findFirst({
      where: {
        employeeId,
        month: payrollPeriod,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Payroll already exists for this employee and month',
      );
    }

    // Get or create payroll cycle
    let payrollCycle = await this.prisma.payrollCycle.findUnique({
      where: { month: payrollPeriod },
    });

    if (!payrollCycle) {
      payrollCycle = await this.prisma.payrollCycle.create({
        data: { month: payrollPeriod },
      });
    }

    // Get employee salary
    const employeeSalary = await this.prisma.employeeSalary.findUnique({
      where: { employeeId },
    });

    if (!employeeSalary) {
      throw new BadRequestException('Employee salary not configured');
    }

    // Calculate payroll
    const calculated = await this.calculatePayroll(employeeId, month, year);

    // Create payslip
    const payroll = await this.prisma.payslip.create({
      data: {
        employeeId,
        employeeSalaryId: employeeSalary.id,
        payrollCycleId: payrollCycle.id,
        month: payrollPeriod,
        workingDays: calculated.workingDays,
        presentDays: calculated.attendanceDays,
        absentDays: calculated.workingDays - calculated.attendanceDays,
        leaveDays: 0, // TODO: Calculate from leave records
        paidDays: calculated.attendanceDays,
        basicSalary: calculated.baseSalary,
        allowances: calculated.allowances.total,
        overtimePay: 0, // TODO: Calculate from attendance
        grossSalary: calculated.grossSalary,
        providentFund: 0, // TODO: Calculate
        tax: calculated.tax.total,
        loanDeduction: calculated.deductions.total,
        absentDeduction: 0,
        otherDeductions: 0,
        totalDeductions: calculated.deductions.total + calculated.tax.total,
        netSalary: calculated.netSalary,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
          },
        },
      },
    });

    // Generate payslip PDF
    const payslipUrl = await this.generatePayslip(payroll.id);

    // Update payslip with PDF URL
    await this.prisma.payslip.update({
      where: { id: payroll.id },
      data: { pdfUrl: payslipUrl },
    });

    // Send payslip email
    await this.emailService.sendPayslipEmail(
      payroll.employee.email,
      payroll.employee.firstName + ' ' + payroll.employee.lastName,
      payroll,
    );

    await this.logAudit(userId, 'CREATE', 'Payroll', payroll.id, null, {
      employeeId,
      month,
      year,
    });

    return this.formatPayrollResponse(payroll);
  }

  async findAll(query: PayrollQueryDto) {
    const { employeeId, month, year, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.PayslipWhereInput = {
      ...(employeeId && { employeeId }),
      ...(month &&
        year && {
          month: `${year}-${String(month).padStart(2, '0')}`,
        }),
    };

    const [payrolls, total] = await Promise.all([
      this.prisma.payslip.findMany({
        where,
        skip,
        take,
        orderBy: { month: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeCode: true,
              department: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.payslip.count({ where }),
    ]);

    return {
      data: payrolls.map((p) => this.formatPayrollResponse(p)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const payroll = await this.prisma.payslip.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            department: {
              select: {
                id: true,
                name: true,
              },
            },
            designation: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }

    return this.formatPayrollResponse(payroll);
  }

  async getEmployeePayrolls(employeeId: string, year?: number) {
    const where: Prisma.PayslipWhereInput = {
      employeeId,
      ...(year && {
        month: {
          startsWith: String(year),
        },
      }),
    };

    const payrolls = await this.prisma.payslip.findMany({
      where,
      orderBy: { month: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    return {
      data: payrolls.map((p) => this.formatPayrollResponse(p)),
    };
  }

  async generatePayslip(payrollId: string): Promise<string> {
    const payroll = await this.prisma.payslip.findUnique({
      where: { id: payrollId },
      include: {
        employee: {
          include: {
            department: true,
            designation: true,
          },
        },
      },
    });

    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }

    // TODO: Implement actual PDF generation using a library like pdfkit or puppeteer
    // For now, return a placeholder URL
    const payslipUrl = `/payslips/${payrollId}.pdf`;

    console.log(`📄 Generating payslip PDF for payroll ${payrollId}`);
    console.log(`Employee: ${payroll.employee.firstName} ${payroll.employee.lastName}`);
    console.log(`Month: ${payroll.month}`);
    console.log(`Net Salary: ${payroll.netSalary}`);

    return payslipUrl;
  }

  // ============================================
  // CALCULATION METHODS
  // ============================================

  private async calculateAllowances(
    employeeId: string,
    baseSalary: number,
    month: number,
    year: number,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        salaryComponents: {
          where: {
            isActive: true,
            component: {
              type: 'ALLOWANCE',
            },
          },
          include: {
            component: true,
          },
        },
      },
    });

    let total = 0;
    const breakdown: any[] = [];

    for (const salaryComponent of employee.salaryComponents) {
      const component = salaryComponent.component;
      let amount = 0;

      if (salaryComponent.amount) {
        amount = Number(salaryComponent.amount);
      } else if (salaryComponent.percentage) {
        amount = (baseSalary * Number(salaryComponent.percentage)) / 100;
      }

      total += amount;
      breakdown.push({
        name: component.name,
        amount: Number(amount.toFixed(2)),
        type: component.type,
      });
    }

    return {
      total: Number(total.toFixed(2)),
      breakdown,
    };
  }

  private async calculateDeductions(
    employeeId: string,
    baseSalary: number,
    month: number,
    year: number,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        salaryComponents: {
          where: {
            isActive: true,
            component: {
              type: 'DEDUCTION',
            },
          },
          include: {
            component: true,
          },
        },
        loans: {
          where: {
            status: 'ACTIVE',
          },
        },
      },
    });

    let total = 0;
    const breakdown: any[] = [];

    // Salary component deductions
    for (const salaryComponent of employee.salaryComponents) {
      const component = salaryComponent.component;
      let amount = 0;

      if (salaryComponent.amount) {
        amount = Number(salaryComponent.amount);
      } else if (salaryComponent.percentage) {
        amount = (baseSalary * Number(salaryComponent.percentage)) / 100;
      }

      total += amount;
      breakdown.push({
        name: component.name,
        amount: Number(amount.toFixed(2)),
        type: component.type,
      });
    }

    // Loan EMI deductions
    for (const loan of employee.loans) {
      const emiAmount = Number(loan.monthlyInstallment || 0);
      total += emiAmount;
      breakdown.push({
        name: `Loan EMI - ${loan.purpose || 'Loan'}`,
        amount: Number(emiAmount.toFixed(2)),
        type: 'LOAN_EMI',
      });
    }

    return {
      total: Number(total.toFixed(2)),
      breakdown,
    };
  }

  private async calculateTax(
    grossSalary: number,
    employeeId: string,
    year: number,
  ) {
    // Get tax slabs for the year
    const taxSlabs = await this.prisma.taxSlab.findMany({
      where: {
        year,
        isActive: true,
      },
      orderBy: { minAmount: 'asc' },
    });

    if (taxSlabs.length === 0) {
      // No tax slabs configured, return zero tax
      return {
        total: 0,
        breakdown: [],
      };
    }

    let totalTax = 0;
    const breakdown: any[] = [];

    // Calculate tax based on slabs
    let remainingIncome = grossSalary;

    for (const slab of taxSlabs) {
      if (remainingIncome <= 0) break;

      const minIncome = Number(slab.minAmount || 0);
      const maxIncome = slab.maxAmount ? Number(slab.maxAmount) : Infinity;
      const rate = Number(slab.rate || 0);

      if (grossSalary > minIncome) {
        const taxableAmount = Math.min(
          remainingIncome,
          maxIncome === Infinity ? remainingIncome : maxIncome - minIncome,
        );

        if (taxableAmount > 0) {
          const taxOnSlab = (taxableAmount * rate) / 100;
          totalTax += taxOnSlab;
          breakdown.push({
            slab: `${minIncome} - ${maxIncome === Infinity ? '∞' : maxIncome}`,
            rate: `${rate}%`,
            taxableAmount: Number(taxableAmount.toFixed(2)),
            tax: Number(taxOnSlab.toFixed(2)),
          });
          remainingIncome -= taxableAmount;
        }
      }
    }

    return {
      total: Number(totalTax.toFixed(2)),
      breakdown,
    };
  }

  private async getAttendanceDays(
    employeeId: string,
    month: number,
    year: number,
  ): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        employeeId,
        date: {
          gte: startDate,
          lte: endDate,
        },
        status: 'PRESENT',
      },
    });

    return records.length;
  }

  private getWorkingDays(month: number, year: number): number {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    let count = 0;
    const current = new Date(startDate);

    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        // Not Sunday (0) or Saturday (6)
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  }

  private formatPayrollResponse(payroll: any) {
    return {
      id: payroll.id,
      employee: payroll.employee
        ? {
            id: payroll.employee.id,
            name: `${payroll.employee.firstName} ${payroll.employee.lastName}`,
            employeeCode: payroll.employee.employeeCode,
            email: payroll.employee.email,
            department: payroll.employee.department,
            designation: payroll.employee.designation,
          }
        : null,
      month: payroll.month,
      baseSalary: payroll.baseSalary ? Number(payroll.baseSalary) : 0,
      allowances: payroll.allowances ? JSON.parse(payroll.allowances) : {},
      deductions: payroll.deductions ? JSON.parse(payroll.deductions) : {},
      grossSalary: payroll.grossSalary ? Number(payroll.grossSalary) : 0,
      tax: payroll.tax ? JSON.parse(payroll.tax) : {},
      netSalary: payroll.netSalary ? Number(payroll.netSalary) : 0,
      attendanceDays: payroll.attendanceDays,
      workingDays: payroll.workingDays,
      status: payroll.status,
      payslipUrl: payroll.payslipUrl,
      createdAt: payroll.createdAt,
      updatedAt: payroll.updatedAt,
    };
  }

  private async logAudit(
    userId: string,
    action: string,
    entity: string,
    entityId: string,
    oldValues: any,
    newValues: any,
  ) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        oldValues: oldValues ? JSON.parse(JSON.stringify(oldValues)) : null,
        newValues: newValues ? JSON.parse(JSON.stringify(newValues)) : null,
      },
    });
  }
}

