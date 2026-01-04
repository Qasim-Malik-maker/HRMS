import {
  IsUUID,
  IsInt,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayrollStatus } from '@prisma/client';

export class CreatePayrollDto {
  @ApiProperty({ example: 'uuid' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ example: 1, minimum: 1, maximum: 12 })
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @ApiProperty({ example: 2024, minimum: 2020 })
  @IsInt()
  @Min(2020)
  year: number;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  baseSalary: number;

  @ApiPropertyOptional()
  @IsOptional()
  allowances?: any;

  @ApiPropertyOptional()
  @IsOptional()
  deductions?: any;

  @ApiProperty({ example: 55000 })
  @IsNumber()
  @Min(0)
  grossSalary: number;

  @ApiPropertyOptional()
  @IsOptional()
  tax?: any;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  netSalary: number;

  @ApiPropertyOptional({ example: 22 })
  @IsOptional()
  @IsInt()
  @Min(0)
  attendanceDays?: number;

  @ApiPropertyOptional({ example: 22 })
  @IsOptional()
  @IsInt()
  @Min(0)
  workingDays?: number;

  @ApiPropertyOptional({ enum: PayrollStatus, default: 'DRAFT' })
  @IsOptional()
  @IsEnum(PayrollStatus)
  status?: PayrollStatus;
}

