import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDepartmentDto,
  UpdateDepartmentDto,
  CreateDesignationDto,
  UpdateDesignationDto,
} from './dto';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // DEPARTMENT METHODS
  // ============================================

  async create(createDepartmentDto: CreateDepartmentDto, userId: string) {
    const { companyId, parentId, headId, ...data } = createDepartmentDto;

    // Validate parent department if provided
    if (parentId) {
      const parent = await this.prisma.department.findUnique({
        where: { id: parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent department not found');
      }
      if (parent.companyId !== companyId) {
        throw new BadRequestException(
          'Parent department must belong to the same company',
        );
      }
    }

    // Validate department head if provided
    if (headId) {
      const head = await this.prisma.employee.findUnique({
        where: { id: headId },
      });
      if (!head) {
        throw new NotFoundException('Department head not found');
      }
    }

    const department = await this.prisma.department.create({
      data: {
        companyId,
        parentId: parentId || null,
        headId: headId || null,
        ...data,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        head: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        _count: {
          select: {
            employees: true,
            children: true,
          },
        },
      },
    });

    await this.logAudit(userId, 'CREATE', 'Department', department.id, null, {
      name: department.name,
      companyId,
    });

    return this.formatDepartmentResponse(department);
  }

  async findAll(companyId?: string) {
    const where: any = {
      isActive: true,
      ...(companyId && { companyId }),
    };

    const departments = await this.prisma.department.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        head: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        _count: {
          select: {
            employees: true,
            children: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return departments.map((dept) => this.formatDepartmentResponse(dept));
  }

  async findOne(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id, deletedAt: null },
      include: {
        company: true,
        parent: {
          include: {
            parent: true,
          },
        },
        head: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            phone: true,
          },
        },
        children: {
          where: { deletedAt: null },
          include: {
            _count: {
              select: {
                employees: true,
              },
            },
          },
        },
        employees: {
          where: { deletedAt: null, status: 'ACTIVE' },
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
            designation: {
              select: {
                id: true,
                title: true,
              },
            },
          },
          take: 10, // Limit for preview
        },
        _count: {
          select: {
            employees: true,
            children: true,
          },
        },
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return this.formatDepartmentResponse(department);
  }

  async update(id: string, updateDepartmentDto: UpdateDepartmentDto, userId: string) {
    const department = await this.prisma.department.findUnique({
      where: { id, deletedAt: null },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    const { parentId, headId, ...data } = updateDepartmentDto;
    const oldValues = { ...department };

    // Prevent circular reference
    if (parentId === id) {
      throw new BadRequestException('Department cannot be its own parent');
    }

    // Validate parent if changed
    if (parentId !== undefined && parentId !== department.parentId) {
      if (parentId) {
        const parent = await this.prisma.department.findUnique({
          where: { id: parentId },
        });
        if (!parent) {
          throw new NotFoundException('Parent department not found');
        }
        // Check for circular reference in hierarchy
        const isCircular = await this.checkCircularReference(id, parentId);
        if (isCircular) {
          throw new BadRequestException(
            'Cannot set parent: would create circular reference',
          );
        }
      }
    }

    // Validate head if changed
    if (headId !== undefined && headId !== department.headId) {
      if (headId) {
        const head = await this.prisma.employee.findUnique({
          where: { id: headId },
        });
        if (!head) {
          throw new NotFoundException('Department head not found');
        }
      }
    }

    const updatedDepartment = await this.prisma.department.update({
      where: { id },
      data: {
        ...data,
        ...(parentId !== undefined && { parentId: parentId || null }),
        ...(headId !== undefined && { headId: headId || null }),
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        head: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        _count: {
          select: {
            employees: true,
            children: true,
          },
        },
      },
    });

    await this.logAudit(
      userId,
      'UPDATE',
      'Department',
      id,
      oldValues,
      updateDepartmentDto,
    );

    return this.formatDepartmentResponse(updatedDepartment);
  }

  async remove(id: string, userId: string) {
    const department = await this.prisma.department.findUnique({
      where: { id, deletedAt: null },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // Check if department has children
    const childrenCount = await this.prisma.department.count({
      where: { parentId: id, deletedAt: null },
    });

    if (childrenCount > 0) {
      throw new BadRequestException(
        'Cannot delete department with child departments. Please reassign or delete children first.',
      );
    }

    // Check if department has employees
    const employeesCount = await this.prisma.employee.count({
      where: { departmentId: id, deletedAt: null },
    });

    if (employeesCount > 0) {
      throw new BadRequestException(
        'Cannot delete department with employees. Please reassign employees first.',
      );
    }

    // Soft delete
    await this.prisma.department.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.logAudit(userId, 'DELETE', 'Department', id, department, null);

    return { message: 'Department deleted successfully' };
  }

  async getEmployees(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id, deletedAt: null },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    const employees = await this.prisma.employee.findMany({
      where: {
        departmentId: id,
        deletedAt: null,
        status: 'ACTIVE',
      },
      include: {
        designation: {
          select: {
            id: true,
            title: true,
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
      orderBy: { firstName: 'asc' },
    });

    return {
      data: employees.map((emp) => ({
        id: emp.id,
        employeeCode: emp.employeeCode,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        phone: emp.phone,
        designation: emp.designation,
        manager: emp.manager,
      })),
    };
  }

  // ============================================
  // DESIGNATION METHODS
  // ============================================

  async createDesignation(
    createDesignationDto: CreateDesignationDto,
    userId: string,
  ) {
    const { departmentId, ...data } = createDesignationDto;

    // Validate department
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    const designation = await this.prisma.designation.create({
      data: {
        departmentId,
        ...data,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
    });

    await this.logAudit(
      userId,
      'CREATE',
      'Designation',
      designation.id,
      null,
      {
        title: designation.title,
        departmentId,
      },
    );

    return this.formatDesignationResponse(designation);
  }

  async findAllDesignations(departmentId?: string) {
    const where: any = {
      deletedAt: null,
      ...(departmentId && { departmentId }),
    };

    const designations = await this.prisma.designation.findMany({
      where,
      include: {
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
      orderBy: { title: 'asc' },
    });

    return {
      data: designations.map((des) => this.formatDesignationResponse(des)),
    };
  }

  async findOneDesignation(id: string) {
    const designation = await this.prisma.designation.findUnique({
      where: { id, deletedAt: null },
      include: {
        department: true,
        employees: {
          where: { deletedAt: null, status: 'ACTIVE' },
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
          },
          take: 10,
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
    });

    if (!designation) {
      throw new NotFoundException('Designation not found');
    }

    return this.formatDesignationResponse(designation);
  }

  async updateDesignation(
    id: string,
    updateDesignationDto: UpdateDesignationDto,
    userId: string,
  ) {
    const designation = await this.prisma.designation.findUnique({
      where: { id, deletedAt: null },
    });

    if (!designation) {
      throw new NotFoundException('Designation not found');
    }

    const oldValues = { ...designation };

    const updatedDesignation = await this.prisma.designation.update({
      where: { id },
      data: updateDesignationDto,
      include: {
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
    });

    await this.logAudit(
      userId,
      'UPDATE',
      'Designation',
      id,
      oldValues,
      updateDesignationDto,
    );

    return this.formatDesignationResponse(updatedDesignation);
  }

  async removeDesignation(id: string, userId: string) {
    const designation = await this.prisma.designation.findUnique({
      where: { id, deletedAt: null },
    });

    if (!designation) {
      throw new NotFoundException('Designation not found');
    }

    // Check if designation has employees
    const employeesCount = await this.prisma.employee.count({
      where: { designationId: id, deletedAt: null },
    });

    if (employeesCount > 0) {
      throw new BadRequestException(
        'Cannot delete designation with employees. Please reassign employees first.',
      );
    }

    await this.prisma.designation.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.logAudit(
      userId,
      'DELETE',
      'Designation',
      id,
      designation,
      null,
    );

    return { message: 'Designation deleted successfully' };
  }

  // ============================================
  // ORGANIZATION HIERARCHY
  // ============================================

  async getHierarchy(companyId?: string) {
    const where: any = {
      deletedAt: null,
      ...(companyId && { companyId }),
    };

    // Get all departments
    const departments = await this.prisma.department.findMany({
      where,
      include: {
        head: {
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
          },
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
    });

    // Build tree structure
    const departmentMap = new Map();
    const rootDepartments: any[] = [];

    // Create map of all departments
    departments.forEach((dept) => {
      departmentMap.set(dept.id, {
        id: dept.id,
        name: dept.name,
        code: dept.code,
        head: dept.head
          ? {
              id: dept.head.id,
              name: `${dept.head.firstName} ${dept.head.lastName}`,
              employeeCode: dept.head.employeeCode,
              photo: dept.head.photo,
              designation: dept.head.designation?.title,
            }
          : null,
        employeeCount: dept._count.employees,
        children: [],
      });
    });

    // Build tree
    departments.forEach((dept) => {
      const deptNode = departmentMap.get(dept.id);
      if (dept.parentId) {
        const parent = departmentMap.get(dept.parentId);
        if (parent) {
          parent.children.push(deptNode);
        } else {
          rootDepartments.push(deptNode);
        }
      } else {
        rootDepartments.push(deptNode);
      }
    });

    return { data: rootDepartments };
  }

  async getOrgChart(companyId?: string) {
    const where: any = {
      deletedAt: null,
      status: 'ACTIVE',
      ...(companyId && { company: { id: companyId } }),
    };

    // Get all employees with their managers
    const employees = await this.prisma.employee.findMany({
      where,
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

    // Build hierarchy tree
    const employeeMap = new Map();
    const rootEmployees: any[] = [];

    // Create map of all employees
    employees.forEach((emp) => {
      employeeMap.set(emp.id, {
        id: emp.id,
        name: `${emp.firstName} ${emp.lastName}`,
        employeeCode: emp.employeeCode,
        photo: emp.photo,
        designation: emp.designation?.title,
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

  // ============================================
  // HELPER METHODS
  // ============================================

  private async checkCircularReference(
    departmentId: string,
    potentialParentId: string,
  ): Promise<boolean> {
    let currentId = potentialParentId;
    const visited = new Set<string>();

    while (currentId) {
      if (currentId === departmentId) {
        return true; // Circular reference detected
      }

      if (visited.has(currentId)) {
        break; // Already checked this branch
      }

      visited.add(currentId);

      const parent = await this.prisma.department.findUnique({
        where: { id: currentId },
        select: { parentId: true },
      });

      if (!parent || !parent.parentId) {
        break; // Reached root
      }

      currentId = parent.parentId;
    }

    return false;
  }

  private formatDepartmentResponse(department: any) {
    return {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      company: department.company
        ? {
            id: department.company.id,
            name: department.company.name,
          }
        : null,
      parent: department.parent
        ? {
            id: department.parent.id,
            name: department.parent.name,
            code: department.parent.code,
          }
        : null,
      head: department.head
        ? {
            id: department.head.id,
            name: `${department.head.firstName} ${department.head.lastName}`,
            employeeCode: department.head.employeeCode,
          }
        : null,
      budget: department.budget ? Number(department.budget) : null,
      employeeCount: department._count?.employees || 0,
      childrenCount: department._count?.children || 0,
      children: department.children
        ? department.children.map((child: any) =>
            this.formatDepartmentResponse(child),
          )
        : undefined,
      employees: department.employees
        ? department.employees.map((emp: any) => ({
            id: emp.id,
            employeeCode: emp.employeeCode,
            name: `${emp.firstName} ${emp.lastName}`,
            email: emp.email,
            designation: emp.designation,
          }))
        : undefined,
      isActive: department.isActive,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };
  }

  private formatDesignationResponse(designation: any) {
    return {
      id: designation.id,
      title: designation.title,
      code: designation.code,
      level: designation.level,
      minSalary: designation.minSalary
        ? Number(designation.minSalary)
        : null,
      maxSalary: designation.maxSalary
        ? Number(designation.maxSalary)
        : null,
      requiredExperience: designation.requiredExperience,
      description: designation.description,
      department: designation.department
        ? {
            id: designation.department.id,
            name: designation.department.name,
          }
        : null,
      employeeCount: designation._count?.employees || 0,
      employees: designation.employees
        ? designation.employees.map((emp: any) => ({
            id: emp.id,
            employeeCode: emp.employeeCode,
            name: `${emp.firstName} ${emp.lastName}`,
            email: emp.email,
          }))
        : undefined,
      isActive: designation.isActive,
      createdAt: designation.createdAt,
      updatedAt: designation.updatedAt,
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

