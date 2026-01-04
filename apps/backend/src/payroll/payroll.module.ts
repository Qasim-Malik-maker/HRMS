import { Module } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { PayrollController } from './payroll.controller';
import { SalaryComponentsService } from './salary-components.service';
import { SalaryComponentsController } from './salary-components.controller';
import { LoansService } from './loans.service';
import { LoansController } from './loans.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { EmailService } from '../common/services/email.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [
    PayrollController,
    SalaryComponentsController,
    LoansController,
  ],
  providers: [
    PayrollService,
    SalaryComponentsService,
    LoansService,
    EmailService,
  ],
  exports: [PayrollService, SalaryComponentsService, LoansService],
})
export class PayrollModule {}

