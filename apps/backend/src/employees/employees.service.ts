import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../common/services/storage.service';
import { EmailService } from '../common/services/email.service';
import { PasswordService } from '../auth/password.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeQueryDto,
} from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class EmployeesService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
    private emailService: EmailService,
    private passwordService: PasswordService,
  ) {}

  async create(createEmployeeDto: CreateEmployeeDto, userId: string) {
    const {
      email,
      firstName,
      lastName,
      phone,
      departmentId,
      designationId,
      joiningDate,
      employmentType,
      managerId,
      salaryStructureId,
      ...employeeData
    } = createEmployeeDto;

    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Generate employee code
    const employeeCode = await this.generateEmployeeCode();

    // Get company ID from department
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
      include: { company: true },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // Create user account
    const defaultPassword = this.generateDefaultPassword();
    const hashedPassword = await this.passwordService.hashPassword(defaultPassword);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        emailVerified: true, // Auto-verify for HR-created accounts
        isActive: true,
      },
    });

    // Create employee
    const employee = await this.prisma.employee.create({
      data: {
        userId: user.id,
        companyId: department.companyId,
        departmentId,
        designationId,
        employeeCode,
        firstName,
        lastName,
        email,
        phone,
        joiningDate: new Date(joiningDate),
        employmentType,
        managerId: managerId || null,
        status: 'ACTIVE',
        ...(employeeData as any),
      } as any,
      include: {
        department: true,
        designation: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    // Create default leave balance
    await this.createDefaultLeaveBalance(employee.id, new Date(joiningDate));

    // Assign default shift if provided
    // This would be done based on department or company policy

    // Create salary structure if provided
    if (salaryStructureId) {
      await this.createEmployeeSalary(employee.id, salaryStructureId);
    }

    // Send welcome email
    await this.emailService.sendWelcomeEmail(
      email,
      firstName,
    );

    // Log audit
    await this.logAudit(userId, 'CREATE', 'Employee', employee.id, null, {
      employeeCode,
      email,
      firstName,
      lastName,
    });

    return this.formatEmployeeResponse(employee);
  }

  async findAll(query: EmployeeQueryDto) {
    const {
      page = 1,
      limit = 20,
      search,
      departmentId,
      designationId,
      status,
      employmentType,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;
    const take = limit;

    // Build where clause
    const where: Prisma.EmployeeWhereInput = {
      // Employee model uses 'status' field, not 'deletedAt'
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { employeeCode: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(departmentId && { departmentId }),
      ...(designationId && { designationId }),
      ...(status && { status }),
      ...(employmentType && { employmentType }),
    };

    // Get total count
    const total = await this.prisma.employee.count({ where });

    // Get employees
    const employees = await this.prisma.employee.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        designation: {
          select: {
            id: true,
            title: true,
            code: true,
          },
        },
        manager: {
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
      data: employees.map((emp) => this.formatEmployeeResponse(emp)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        department: true,
        designation: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
          },
        },
        contacts: true,
        addresses: true,
        documents: true,
        education: true,
        experience: true,
        bankDetails: true,
        emergencyContacts: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return this.formatEmployeeResponse(employee);
  }

  async update(id: string, updateEmployeeDto: UpdateEmployeeDto, userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const oldValues = { ...employee };

    // Handle joining date conversion
    const updateData: any = { ...updateEmployeeDto };
    if (updateEmployeeDto.joiningDate) {
      updateData.joiningDate = new Date(updateEmployeeDto.joiningDate);
    }

    const updatedEmployee = await this.prisma.employee.update({
      where: { id },
      data: updateData,
      include: {
        department: true,
        designation: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });

    // Log audit
    await this.logAudit(
      userId,
      'UPDATE',
      'Employee',
      id,
      oldValues,
      updateData,
    );

    return this.formatEmployeeResponse(updatedEmployee);
  }

  async remove(id: string, userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Set status to TERMINATED instead of soft delete
    await this.prisma.employee.update({
      where: { id },
      data: { status: 'TERMINATED' },
    });

    // Deactivate user account
    if (employee.userId) {
      await this.prisma.user.update({
        where: { id: employee.userId },
        data: { isActive: false },
      });
    }

    // Log audit
    await this.logAudit(userId, 'DELETE', 'Employee', id, employee, null);

    return { message: 'Employee deleted successfully' };
  }

  async uploadDocument(
    employeeId: string,
    file: Express.Multer.File,
    type: string,
    userId: string,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Upload file to storage
    const fileUrl = await this.storageService.uploadFile(file, 'documents');

    // Create document record
    const document = await this.prisma.employeeDocument.create({
      data: {
        employeeId,
        type,
        name: file.originalname,
        fileUrl,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
    });

    // Log audit
    await this.logAudit(
      userId,
      'CREATE',
      'EmployeeDocument',
      document.id,
      null,
      { type, name: file.originalname },
    );

    return document;
  }

  async uploadPhoto(
    employeeId: string,
    file: Express.Multer.File,
    userId: string,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Upload photo to storage
    const photoUrl = await this.storageService.uploadFile(file, 'photos');

    // Update employee photo
    const updatedEmployee = await this.prisma.employee.update({
      where: { id: employeeId },
      data: { photo: photoUrl },
    });

    // Log audit
    await this.logAudit(
      userId,
      'UPDATE',
      'Employee',
      employeeId,
      { photo: employee.photo },
      { photo: photoUrl },
    );

    return { photo: photoUrl };
  }

  async getDirectory(query: EmployeeQueryDto) {
    const { search, departmentId } = query;

    const where: Prisma.EmployeeWhereInput = {
      status: 'ACTIVE',
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { employeeCode: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(departmentId && { departmentId }),
    };

    const employees = await this.prisma.employee.findMany({
      where,
      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        photo: true,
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
      orderBy: { firstName: 'asc' },
    });

    return { data: employees };
  }

  async getHierarchy() {
    // Get all employees with their managers
    const employees = await this.prisma.employee.findMany({
      where: {
        status: 'ACTIVE',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeCode: true,
        photo: true,
        designation: {
          select: {
            title: true,
          },
        },
        managerId: true,
      },
    });

    // Build hierarchy tree
    const employeeMap = new Map();
    const rootEmployees: any[] = [];

    // Create map of all employees
    employees.forEach((emp) => {
      employeeMap.set(emp.id, {
        ...emp,
        children: [],
      });
    });

    // Build tree structure
    employees.forEach((emp) => {
      const employeeNode = employeeMap.get(emp.id);
      if (emp.managerId) {
        const manager = employeeMap.get(emp.managerId);
        if (manager) {
          manager.children.push(employeeNode);
        } else {
          rootEmployees.push(employeeNode);
        }
      } else {
        rootEmployees.push(employeeNode);
      }
    });

    return { data: rootEmployees };
  }

  async bulkImport(employees: CreateEmployeeDto[], userId: string) {
    const results = {
      success: [] as any[],
      failed: [] as any[],
    };

    for (const employeeData of employees) {
      try {
        const employee = await this.create(employeeData, userId);
        results.success.push(employee);
      } catch (error: any) {
        results.failed.push({
          data: employeeData,
          error: error.message,
        });
      }
    }

    return results;
  }

  private async generateEmployeeCode(): Promise<string> {
    // Get the last employee code
    const lastEmployee = await this.prisma.employee.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { employeeCode: true },
    });

    if (!lastEmployee || !lastEmployee.employeeCode) {
      return 'EMP-0001';
    }

    // Extract number from code (e.g., EMP-0001 -> 1)
    const match = lastEmployee.employeeCode.match(/\d+$/);
    if (!match) {
      return 'EMP-0001';
    }

    const nextNumber = parseInt(match[0], 10) + 1;
    return `EMP-${nextNumber.toString().padStart(4, '0')}`;
  }

  private generateDefaultPassword(): string {
    // Generate a random password
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one of each required character type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
    password += '0123456789'[Math.floor(Math.random() * 10)];
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)];

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  private async createDefaultLeaveBalance(
    employeeId: string,
    joiningDate: Date,
  ) {
    const currentYear = new Date().getFullYear();
    const leaveTypes = await this.prisma.leaveType.findMany({
      where: { isActive: true },
    });

    for (const leaveType of leaveTypes) {
      // Calculate pro-rated leave based on joining date
      const monthsRemaining = 12 - joiningDate.getMonth();
      const proRatedDays = Math.floor(
        (leaveType.maxDays * monthsRemaining) / 12,
      );

      await this.prisma.leaveBalance.create({
        data: {
          employeeId,
          leaveTypeId: leaveType.id,
          year: currentYear,
          totalDays: proRatedDays,
          usedDays: 0,
          carryForward: 0,
          encashed: 0,
        },
      });
    }
  }

  private async createEmployeeSalary(
    employeeId: string,
    salaryStructureId: string,
  ) {
    const salaryStructure = await this.prisma.salaryStructure.findUnique({
      where: { id: salaryStructureId },
      include: {
        components: {
          include: {
            component: true,
          },
        },
      },
    });

    if (!salaryStructure) {
      throw new NotFoundException('Salary structure not found');
    }

    // Calculate gross and net salary
    let grossSalary = 0;
    let totalDeductions = 0;

    salaryStructure.components.forEach((sc) => {
      if (sc.component.type === 'EARNING') {
        grossSalary += Number(sc.amount);
      } else {
        totalDeductions += Number(sc.amount);
      }
    });

    const netSalary = grossSalary - totalDeductions;

    await this.prisma.employeeSalary.create({
      data: {
        employeeId,
        salaryStructureId,
        grossSalary,
        netSalary,
        effectiveDate: new Date(),
      },
    });
  }

  private formatEmployeeResponse(employee: any) {
    return {
      id: employee.id,
      employeeCode: employee.employeeCode,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      cnic: employee.cnic,
      dateOfBirth: employee.dateOfBirth,
      gender: employee.gender,
      maritalStatus: employee.maritalStatus,
      photo: employee.photo,
      joiningDate: employee.joiningDate,
      employmentType: employee.employmentType,
      status: employee.status,
      department: employee.department
        ? {
            id: employee.department.id,
            name: employee.department.name,
            code: employee.department.code,
          }
        : null,
      designation: employee.designation
        ? {
            id: employee.designation.id,
            title: employee.designation.title,
            code: employee.designation.code,
          }
        : null,
      manager: employee.manager
        ? {
            id: employee.manager.id,
            name: `${employee.manager.firstName} ${employee.manager.lastName}`,
            employeeCode: employee.manager.employeeCode,
          }
        : null,
      contacts: employee.contacts || undefined,
      addresses: employee.addresses || undefined,
      documents: employee.documents || undefined,
      education: employee.education || undefined,
      experience: employee.experience || undefined,
      bankDetails: employee.bankDetails || undefined,
      emergencyContacts: employee.emergencyContacts || undefined,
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

