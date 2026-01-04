import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSalaryComponentDto {
  @ApiProperty({ example: 'House Rent Allowance' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'HRA' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'ALLOWANCE', enum: ['ALLOWANCE', 'DEDUCTION'] })
  @IsEnum(['ALLOWANCE', 'DEDUCTION'])
  type: string;

  @ApiProperty({
    example: 'FIXED',
    enum: ['FIXED', 'PERCENTAGE'],
  })
  @IsEnum(['FIXED', 'PERCENTAGE'])
  calculationType: string;

  @ApiPropertyOptional({ example: 5000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  percentage?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isTaxable?: boolean = true;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

