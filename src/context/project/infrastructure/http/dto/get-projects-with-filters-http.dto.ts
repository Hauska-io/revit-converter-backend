import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { OnlyOneField } from '../validations/only-one-filter.validator';

export class FilterProjectHttpDto {
  @ApiPropertyOptional({
    description: 'Filter by project ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({
    description: 'Filter by project name',
    example: 'My Project',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Filter by project address',
    example: '123 Main St',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @OnlyOneField({
    message: 'Only one filter can be provided: id, name, or address',
  })
  validateOnlyOneField: string;
}
