import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectLeaveDto {
  @ApiProperty({ example: 'Insufficient team coverage' })
  @IsString()
  comment: string;
}

