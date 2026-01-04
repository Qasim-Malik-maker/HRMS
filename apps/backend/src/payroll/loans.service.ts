import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLoanDto, UpdateLoanDto, ApproveLoanDto } from './dto';

@Injectable()
export class LoansService {
  constructor(private prisma: PrismaService) {}

  async create(employeeId: string, createLoanDto: CreateLoanDto, userId: string) {
    const { amount, tenure, purpose } = createLoanDto;

    // Validate employee
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Calculate EMI
    const interestRate = 12; // 12% annual interest rate (can be made configurable)
    const monthlyRate = interestRate / 12 / 100;
    const monthlyInstallment =
      (amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
      (Math.pow(1 + monthlyRate, tenure) - 1);

    const loan = await this.prisma.loan.create({
      data: {
        employeeId,
        amount: amount,
        tenure,
        interestRate: interestRate,
        monthlyInstallment: monthlyInstallment,
        purpose,
        status: 'PENDING',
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

    await this.logAudit(userId, 'CREATE', 'Loan', loan.id, null, {
      employeeId,
      amount,
      purpose,
    });

    return this.formatLoanResponse(loan);
  }

  async findAll(employeeId?: string) {
    const where: any = {};
    if (employeeId) {
      where.employeeId = employeeId;
    }

    const loans = await this.prisma.loan.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: loans.map((loan) => this.formatLoanResponse(loan)),
    };
  }

  async findOne(id: string) {
    const loan = await this.prisma.loan.findUnique({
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
          },
        },
        installments: {
          orderBy: { dueDate: 'asc' },
        },
      },
    });

    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    return this.formatLoanResponse(loan);
  }

  async update(id: string, updateLoanDto: UpdateLoanDto, userId: string) {
    const loan = await this.prisma.loan.findUnique({
      where: { id },
    });

    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    if (loan.status !== 'PENDING') {
      throw new BadRequestException('Can only update pending loans');
    }

    const oldValues = { ...loan };

    const updatedLoan = await this.prisma.loan.update({
      where: { id },
      data: updateLoanDto,
      include: {
        employee: true,
      },
    });

    await this.logAudit(userId, 'UPDATE', 'Loan', id, oldValues, updateLoanDto);

    return this.formatLoanResponse(updatedLoan);
  }

  async approve(id: string, approveLoanDto: ApproveLoanDto, userId: string) {
    const loan = await this.prisma.loan.findUnique({
      where: { id },
      include: {
        employee: true,
      },
    });

    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    if (loan.status !== 'PENDING') {
      throw new BadRequestException('Loan is not pending approval');
    }

    // Create repayment schedule
    const installments = [];
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() + 1); // Start from next month

    for (let i = 0; i < loan.tenure; i++) {
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      installments.push({
        loanId: loan.id,
        installmentNumber: i + 1,
        amount: loan.monthlyInstallment,
        dueDate,
        status: 'PENDING',
      });
    }

    await this.prisma.loanInstallment.createMany({
      data: installments,
    });

    // Update loan status
    const updatedLoan = await this.prisma.loan.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedBy: userId,
        approvedAt: new Date(),
        startDate: new Date(),
      },
      include: {
        employee: true,
        installments: true,
      },
    });

    await this.logAudit(userId, 'UPDATE', 'Loan', id, loan, {
      status: 'APPROVED',
      approvedBy: userId,
    });

    return this.formatLoanResponse(updatedLoan);
  }

  async reject(id: string, reason: string, userId: string) {
    const loan = await this.prisma.loan.findUnique({
      where: { id },
    });

    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    if (loan.status !== 'PENDING') {
      throw new BadRequestException('Loan is not pending approval');
    }

    const updatedLoan = await this.prisma.loan.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });

    await this.logAudit(userId, 'UPDATE', 'Loan', id, loan, {
      status: 'CANCELLED',
      reason,
    });

    return this.formatLoanResponse(updatedLoan);
  }

  async recordRepayment(
    installmentId: string,
    amount: number,
    paymentDate: Date,
    userId: string,
  ) {
    const installment = await this.prisma.loanInstallment.findUnique({
      where: { id: installmentId },
      include: {
        loan: true,
      },
    });

    if (!installment) {
      throw new NotFoundException('Installment record not found');
    }

    if (installment.status === 'PAID') {
      throw new BadRequestException('Installment already paid');
    }

    const updatedInstallment = await this.prisma.loanInstallment.update({
      where: { id: installmentId },
      data: {
        paidDate: paymentDate,
        status: 'PAID',
      },
    });

    await this.logAudit(userId, 'UPDATE', 'LoanInstallment', installmentId, installment, {
      status: 'PAID',
      paidDate: paymentDate,
    });

    return updatedInstallment;
  }

  private formatLoanResponse(loan: any) {
    return {
      id: loan.id,
      employee: loan.employee
        ? {
            id: loan.employee.id,
            name: `${loan.employee.firstName} ${loan.employee.lastName}`,
            employeeCode: loan.employee.employeeCode,
            email: loan.employee.email,
            department: loan.employee.department,
          }
        : null,
      amount: loan.amount ? Number(loan.amount) : 0,
      tenure: loan.tenure,
      interestRate: loan.interestRate ? Number(loan.interestRate) : 0,
      monthlyInstallment: loan.monthlyInstallment ? Number(loan.monthlyInstallment) : 0,
      purpose: loan.purpose,
      status: loan.status,
      approvedBy: loan.approvedBy,
      approvedAt: loan.approvedAt,
      startDate: loan.startDate,
      endDate: loan.endDate,
      installments: loan.installments
        ? loan.installments.map((r: any) => ({
            id: r.id,
            installmentNumber: r.installmentNumber,
            dueDate: r.dueDate,
            amount: r.amount ? Number(r.amount) : 0,
            paidDate: r.paidDate,
            status: r.status,
          }))
        : [],
      createdAt: loan.createdAt,
      updatedAt: loan.updatedAt,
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

