import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ThermalComfortDto {
  @ApiProperty({
    description: 'Start date of the thermal comfort analysis (ISO 8601)',
    example: '2024-01-01',
    type: String,
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'End date of the thermal comfort analysis (ISO 8601)',
    example: '2024-12-31',
    type: String,
  })
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: 'Clothing insulation (clo): 0 = nude, 0.5 = typical office, 1.0 = business suit, 2.0 = heavy winter',
    example: 0.5,
    type: Number,
    minimum: 0,
    maximum: 2,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(2)
  clothing: number;

  @ApiProperty({
    description: 'Metabolic rate (met): 1.0 = seated, 1.2 = standing, 1.4 = light cooking, 2.0 = walking',
    example: 1.0,
    type: Number,
    minimum: 0.8,
    maximum: 4.0,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0.8)
  @Max(4.0)
  metabolicRate: number;

  @ApiProperty({
    description: 'Project ID',
    example: '27cd1c3c-c9a2-4c16-b5be-90529efba411',
  })
  @Type(() => String)
  @IsString()
  projectId: string;
}

export class ThermalComfortResultDto {
  @ApiProperty({
    description: 'Sensor/Space ID',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  sensorId: string;

  @ApiProperty({
    description: 'Human-readable space name',
    example: 'Kitchen',
  })
  spaceName: string;

  @ApiProperty({
    description: 'Mean Predicted Mean Vote (-3 to +3 scale): negative = cold, positive = hot',
    example: -0.53,
  })
  meanPmv: number;

  @ApiProperty({
    description: 'Percentage of hours meeting ASHRAE 55-2023 80% acceptability (PPD ≤ 20%)',
    example: 49.5,
  })
  acceptablePercentage: number;

  @ApiProperty({
    description: 'Primary driver of thermal discomfort: 0 = Neutral, 1 = Low temp, 2 = High temp',
    example: 1,
    enum: [0, 1, 2],
  })
  topDriver: number;

  @ApiProperty({
    description: 'Number of valid measurement samples',
    example: 7557,
  })
  sampleCount: number;

  @ApiProperty({
    description: 'Number of samples that used neutral RH (50%) due to missing humidity data',
    example: 0,
  })
  neutralRhCount: number;
}
