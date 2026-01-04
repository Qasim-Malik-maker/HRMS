import {
  IsNumber,
  IsString,
  IsInt,
  IsEnum,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLoanDto {
  @ApiProperty({ example: 100000 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({
    example: 'PERSONAL',
    enum: ['PERSONAL', 'HOME', 'VEHICLE', 'EDUCATION', 'MEDICAL'],
  })
  @IsEnum(['PERSONAL', 'HOME', 'VEHICLE', 'EDUCATION', 'MEDICAL'])
  loanType: string;

  @ApiProperty({ example: 12, minimum: 1, maximum: 60 })
  @IsInt()
  @Min(1)
  tenure: number;

  @ApiProperty({ example: 'Home renovation' })
  @IsString()
  purpose: string;
}

