import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { PatchDto } from '@context/material/application/patch.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsObject } from 'class-validator';

export class PatchHttpDto implements PatchDto {
  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  materialProperties?: JsonBColumn;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  metadata?: JsonBColumn;
}
