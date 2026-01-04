import {
  IsUUID,
  IsDateString,
  IsString,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLeaveRequestDto {
  @ApiProperty({ example: 'uuid' })
  @IsUUID()
  leaveTypeId: string;

  @ApiProperty({ example: '2024-02-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2024-02-05' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isHalfDay?: boolean = false;

  @ApiProperty({ example: 'Family vacation' })
  @IsString()
  reason: string;

  @ApiPropertyOptional({ example: 'https://example.com/medical-cert.pdf' })
  @IsOptional()
  @IsString()
  attachment?: string;
}

