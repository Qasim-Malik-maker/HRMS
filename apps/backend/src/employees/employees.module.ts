import { Module } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageService } from '../common/services/storage.service';
import { EmailService } from '../common/services/email.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [EmployeesController],
  providers: [EmployeesService, StorageService, EmailService],
  exports: [EmployeesService],
})
export class EmployeesModule {}

