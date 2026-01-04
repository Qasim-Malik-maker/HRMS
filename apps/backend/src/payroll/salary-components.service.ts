import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSalaryComponentDto, UpdateSalaryComponentDto } from './dto';

@Injectable()
export class SalaryComponentsService {
  constructor(private prisma: PrismaService) {}

  async createComponent(
    createSalaryComponentDto: CreateSalaryComponentDto,
    userId: string,
  ) {
    // Check if code already exists
    const existing = await this.prisma.salaryComponent.findUnique({
      where: { code: createSalaryComponentDto.code },
    });

    if (existing) {
      throw new BadRequestException('Salary component with this code already exists');
    }

    const component = await this.prisma.salaryComponent.create({
      data: createSalaryComponentDto,
    });

    await this.logAudit(userId, 'CREATE', 'SalaryComponent', component.id, null, {
      name: component.name,
      code: component.code,
    });

    return component;
  }

  async findAll() {
    const components = await this.prisma.salaryComponent.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    return { data: components };
  }

  async findOne(id: string) {
    const component = await this.prisma.salaryComponent.findUnique({
      where: { id },
    });

    if (!component) {
      throw new NotFoundException('Salary component not found');
    }

    return component;
  }

  async update(
    id: string,
    updateSalaryComponentDto: UpdateSalaryComponentDto,
    userId: string,
  ) {
    const component = await this.prisma.salaryComponent.findUnique({
      where: { id },
    });

    if (!component) {
      throw new NotFoundException('Salary component not found');
    }

    const oldValues = { ...component };

    const updatedComponent = await this.prisma.salaryComponent.update({
      where: { id },
      data: updateSalaryComponentDto,
    });

    await this.logAudit(
      userId,
      'UPDATE',
      'SalaryComponent',
      id,
      oldValues,
      updateSalaryComponentDto,
    );

    return updatedComponent;
  }

  async remove(id: string, userId: string) {
    const component = await this.prisma.salaryComponent.findUnique({
      where: { id },
    });

    if (!component) {
      throw new NotFoundException('Salary component not found');
    }

    // Check if component is assigned to employees
    const assignments = await this.prisma.employeeSalaryComponent.count({
      where: {
        componentId: id,
        isActive: true,
      },
    });

    if (assignments > 0) {
      throw new BadRequestException(
        'Cannot delete salary component that is assigned to employees',
      );
    }

    await this.prisma.salaryComponent.update({
      where: { id },
      data: { isActive: false },
    });

    await this.logAudit(userId, 'DELETE', 'SalaryComponent', id, component, null);

    return { message: 'Salary component deleted successfully' };
  }

  async assignToEmployee(
    employeeId: string,
    componentId: string,
    userId: string,
  ) {
    // Check if already assigned
    const existing = await this.prisma.employeeSalaryComponent.findUnique({
      where: {
        employeeId_componentId: {
          employeeId,
          componentId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Component already assigned to employee');
    }

    const assignment = await this.prisma.employeeSalaryComponent.create({
      data: {
        employeeId,
        componentId,
        isActive: true,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        component: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    await this.logAudit(userId, 'CREATE', 'EmployeeSalaryComponent', assignment.id, null, {
      employeeId,
      componentId,
    });

    return assignment;
  }

  async removeFromEmployee(
    employeeId: string,
    componentId: string,
    userId: string,
  ) {
    const assignment = await this.prisma.employeeSalaryComponent.findUnique({
      where: {
        employeeId_componentId: {
          employeeId,
          componentId,
        },
      },
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    await this.prisma.employeeSalaryComponent.update({
      where: {
        employeeId_componentId: {
          employeeId,
          componentId,
        },
      },
      data: { isActive: false },
    });

    await this.logAudit(userId, 'UPDATE', 'EmployeeSalaryComponent', assignment.id, assignment, {
      isActive: false,
    });

    return { message: 'Component removed from employee' };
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

