import { PartialType } from '@nestjs/swagger';
import { CreateLoanDto } from './create-loan.dto';

export class UpdateLoanDto extends PartialType(CreateLoanDto) {
  // Cannot update amount, loanType, tenure after creation
  amount?: never;
  loanType?: never;
  tenure?: never;
}

