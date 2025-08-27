// infrastructure/dto/condensation-risk.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CondensationRiskDto {
  @ApiProperty({
    description: 'Start date of the simulation (ISO 8601)',
    example: '2025-04-01',
    type: String,
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'End date of the simulation (ISO 8601)',
    example: '2025-05-01',
    type: String,
  })
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: 'Value of φ_si_cr (umbral de condensación)',
    example: 0.8,
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  phiSiCr: number;

  @ApiProperty({
    example: 0.04,
    type: Number,
    description: 'External surface resistance (R_se): 0.04 m²·K/W',
  })
  @Type(() => Number)
  @IsNumber()
  rSe: number;

  @ApiProperty({
    description: 'Project ID',
    example: '27cd1c3c-c9a2-4c16-b5be-90529efba411',
  })
  @Type(() => String)
  @IsString()
  projectId: string;
}
