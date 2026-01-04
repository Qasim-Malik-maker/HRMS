import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ClockOutDto {
  @ApiPropertyOptional({ example: 'Completed all tasks' })
  @IsOptional()
  @IsString()
  notes?: string;
}

