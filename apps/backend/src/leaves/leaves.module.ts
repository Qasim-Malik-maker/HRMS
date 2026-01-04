import { Module } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { LeavesController } from './leaves.controller';
import { LeaveTypesService } from './leave-types.service';
import { LeaveTypesController } from './leave-types.controller';
import { HolidaysService } from './holidays.service';
import { HolidaysController } from './holidays.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { EmailService } from '../common/services/email.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [LeavesController, LeaveTypesController, HolidaysController],
  providers: [
    LeavesService,
    LeaveTypesService,
    HolidaysService,
    EmailService,
  ],
  exports: [LeavesService, LeaveTypesService, HolidaysService],
})
export class LeavesModule {}

