import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto';

@Injectable()
export class HolidaysService {
  constructor(private prisma: PrismaService) {}

  async create(createHolidayDto: CreateHolidayDto, userId: string) {
    const holidayDate = new Date(createHolidayDto.date);
    holidayDate.setHours(0, 0, 0, 0);

    // Check if holiday already exists for this date
    const existing = await this.prisma.holiday.findFirst({
      where: {
        date: holidayDate,
        name: createHolidayDto.name,
      },
    });

    if (existing) {
      throw new BadRequestException('Holiday already exists for this date');
    }

    const holiday = await this.prisma.holiday.create({
      data: {
        ...createHolidayDto,
        date: holidayDate,
      },
    });

    await this.logAudit(userId, 'CREATE', 'Holiday', holiday.id, null, {
      name: holiday.name,
      date: holidayDate,
    });

    return holiday;
  }

  async findAll(year?: number) {
    const where: any = {};

    if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    const holidays = await this.prisma.holiday.findMany({
      where,
      orderBy: { date: 'asc' },
    });

    return { data: holidays };
  }

  async findUpcoming(days: number = 30) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    const holidays = await this.prisma.holiday.findMany({
      where: {
        date: {
          gte: today,
          lte: futureDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    return { data: holidays };
  }

  async findOne(id: string) {
    const holiday = await this.prisma.holiday.findUnique({
      where: { id },
    });

    if (!holiday) {
      throw new NotFoundException('Holiday not found');
    }

    return holiday;
  }

  async update(id: string, updateHolidayDto: UpdateHolidayDto, userId: string) {
    const holiday = await this.prisma.holiday.findUnique({
      where: { id },
    });

    if (!holiday) {
      throw new NotFoundException('Holiday not found');
    }

    const oldValues = { ...holiday };

    const updateData: any = { ...updateHolidayDto };
    if (updateHolidayDto.date) {
      updateData.date = new Date(updateHolidayDto.date);
      updateData.date.setHours(0, 0, 0, 0);
    }

    const updatedHoliday = await this.prisma.holiday.update({
      where: { id },
      data: updateData,
    });

    await this.logAudit(userId, 'UPDATE', 'Holiday', id, oldValues, updateData);

    return updatedHoliday;
  }

  async remove(id: string, userId: string) {
    const holiday = await this.prisma.holiday.findUnique({
      where: { id },
    });

    if (!holiday) {
      throw new NotFoundException('Holiday not found');
    }

    await this.prisma.holiday.delete({
      where: { id },
    });

    await this.logAudit(userId, 'DELETE', 'Holiday', id, holiday, null);

    return { message: 'Holiday deleted successfully' };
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

