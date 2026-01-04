import { IsString, IsDateString, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateHolidayDto {
  @ApiProperty({ example: 'Eid-ul-Fitr' })
  @IsString()
  name: string;

  @ApiProperty({ example: '2024-04-10' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'PUBLIC', enum: ['PUBLIC', 'OPTIONAL', 'REGIONAL'] })
  @IsString()
  type: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean = false;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

