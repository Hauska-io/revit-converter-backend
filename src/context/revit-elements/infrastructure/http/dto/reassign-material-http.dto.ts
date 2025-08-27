// assign-material-to-element.dto.ts
import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignMaterialToElementHttpDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  elementId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  materialId: string;
}
