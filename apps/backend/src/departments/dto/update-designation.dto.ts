import { PartialType } from '@nestjs/swagger';
import { CreateDesignationDto } from './create-designation.dto';

export class UpdateDesignationDto extends PartialType(CreateDesignationDto) {
  // Remove departmentId from update (cannot change department)
  departmentId?: never;
}

