import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceService } from './attendance.service';
import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

describe('AttendanceService', () => {
  let service: AttendanceService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    attendanceRecord: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      upsert: jest.fn(),
      count: jest.fn(),
    },
    employeeShift: {
      findFirst: jest.fn(),
    },
    shift: {
      findUnique: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  };


  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('clockIn', () => {
    it('should clock in successfully', async () => {
      const employeeId = '1';
      const clockInDto = {
        latitude: 24.8607,
        longitude: 67.0011,
        location: 'Office',
      };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      mockPrismaService.attendanceRecord.findUnique.mockResolvedValue(null);
      mockPrismaService.employeeShift.findFirst.mockResolvedValue({
        shift: {
          startTime: '09:00',
          gracePeriod: 15,
        },
      });
      mockPrismaService.attendanceRecord.upsert.mockResolvedValue({
        id: '1',
        employeeId,
        date: today,
        clockIn: new Date(),
        status: 'PRESENT',
        employee: {
          id: employeeId,
          firstName: 'John',
          lastName: 'Doe',
          employeeCode: 'EMP-001',
        },
      });

      const result = await service.clockIn(employeeId, clockInDto, 'user-id');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('clockIn');
      expect(mockPrismaService.attendanceRecord.upsert).toHaveBeenCalled();
    });

    it('should throw BadRequestException if already clocked in', async () => {
      const employeeId = '1';
      const clockInDto = {};

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      mockPrismaService.attendanceRecord.findUnique.mockResolvedValue({
        id: '1',
        clockIn: new Date(),
      });

      await expect(
        service.clockIn(employeeId, clockInDto, 'user-id')
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('clockOut', () => {
    it('should clock out successfully', async () => {
      const employeeId = '1';
      const clockOutDto = {};

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const clockInTime = new Date();
      clockInTime.setHours(9, 0, 0, 0);

      const mockAttendance = {
        id: '1',
        employeeId,
        date: today,
        clockIn: clockInTime,
        clockOut: null,
        employee: {
          id: employeeId,
          firstName: 'John',
          lastName: 'Doe',
          employeeCode: 'EMP-001',
        },
      };

      mockPrismaService.attendanceRecord.findUnique.mockResolvedValue(
        mockAttendance
      );
      mockPrismaService.employeeShift.findFirst.mockResolvedValue({
        shift: {
          endTime: '18:00',
        },
      });
      mockPrismaService.attendanceRecord.update.mockResolvedValue({
        ...mockAttendance,
        clockOut: new Date(),
        workHours: 8,
      });

      const result = await service.clockOut(employeeId, clockOutDto, 'user-id');

      expect(result).toHaveProperty('clockOut');
      expect(mockPrismaService.attendanceRecord.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException if not clocked in', async () => {
      const employeeId = '1';
      const clockOutDto = {};

      mockPrismaService.attendanceRecord.findUnique.mockResolvedValue(null);

      await expect(
        service.clockOut(employeeId, clockOutDto, 'user-id')
      ).rejects.toThrow(BadRequestException);
    });
  });
});

