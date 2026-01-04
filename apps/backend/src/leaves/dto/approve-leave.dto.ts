import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveLeaveDto {
  @ApiPropertyOptional({ example: 'Approved' })
  @IsOptional()
  @IsString()
  comment?: string;
}

