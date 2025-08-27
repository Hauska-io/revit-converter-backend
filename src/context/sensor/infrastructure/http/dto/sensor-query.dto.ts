import {
  IsOptional,
  IsString,
  IsISO8601,
  ValidateIf,
  Validate,
  ValidationArguments,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { BadRequestException } from '@nestjs/common';

export class SensorQueryDto {
  @ApiPropertyOptional({
    description: 'Device ID to filter sensors',
    example: 'device-123',
  })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiPropertyOptional({
    description: 'Start date in ISO8601 format',
    example: '2024-03-20T00:00:00Z',
  })
  @IsOptional()
  @IsISO8601()
  from?: string;

  @ApiPropertyOptional({
    description: 'End date in ISO8601 format',
    example: '2024-03-21T00:00:00Z',
  })
  @IsOptional()
  @IsISO8601()
  @ValidateIf((o: SensorQueryDto) => o.from !== undefined)
  @Validate((value: string, args: ValidationArguments) => {
    const from = (args.object as SensorQueryDto).from;
    if (!value) {
      throw new BadRequestException('End date is required when start date is provided');
    }
    if (from && value) {
      const fromDate = new Date(from);
      const toDate = new Date(value);
      if (toDate <= fromDate) {
        throw new BadRequestException('End date must be greater than start date');
      }
    }
    return true;
  })
  to?: string;
}
