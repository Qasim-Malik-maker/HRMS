import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesService } from './employees.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';

describe('EmployeesService', () => {
  let service: EmployeesService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    employee: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    department: {
      findUnique: jest.fn(),
    },
    leaveBalance: {
      createMany: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an employee successfully', async () => {
      const createDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        joiningDate: '2024-01-01',
        departmentId: 'dept-1',
        designationId: 'desig-1',
        employmentType: 'FULL_TIME' as any,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.employee.count.mockResolvedValue(0);
      mockPrismaService.department = {
        findUnique: jest.fn().mockResolvedValue({
          id: 'dept-1',
          companyId: 'company-1',
          company: { id: 'company-1' },
        }),
      };
      mockPrismaService.user.create.mockResolvedValue({
        id: 'user-1',
        email: createDto.email,
      });
      mockPrismaService.employee.create.mockResolvedValue({
        id: '1',
        employeeCode: 'EMP-0001',
        ...createDto,
        department: { id: 'dept-1', name: 'IT' },
        designation: { id: 'desig-1', name: 'Developer' },
      });
      mockPrismaService.leaveBalance = {
        createMany: jest.fn().mockResolvedValue({ count: 3 }),
      };

      const result = await service.create(createDto, 'user-id');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('employeeCode');
      expect(mockPrismaService.employee.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      const createDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'existing@example.com',
        joiningDate: '2024-01-01',
        departmentId: 'dept-1',
        designationId: 'desig-1',
        employmentType: 'FULL_TIME' as any,
      };

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'existing',
        email: createDto.email,
      });

      await expect(service.create(createDto, 'user-id')).rejects.toThrow(
        ConflictException
      );
    });
  });

  describe('findOne', () => {
    it('should return employee by id', async () => {
      const employeeId = '1';
      const mockEmployee = {
        id: employeeId,
        employeeCode: 'EMP-0001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      };

      mockPrismaService.employee.findUnique.mockResolvedValue(mockEmployee);

      const result = await service.findOne(employeeId);

      expect(result).toEqual(mockEmployee);
      expect(mockPrismaService.employee.findUnique).toHaveBeenCalledWith({
        where: { id: employeeId, deletedAt: null },
      });
    });

    it('should throw NotFoundException if employee not found', async () => {
      mockPrismaService.employee.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});

