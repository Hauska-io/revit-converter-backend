import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiPropertyOptional({
    description: 'The given id of the project in the provider',
    example: '8c9daeee-0e3e-4084-9a8d-8bc32106c8fa',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  providerProjectId: string;

  @ApiPropertyOptional({
    description: 'Name of the project',
    example: 'This is a name for the project',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({
    description: 'Address of the project',
    example: 'P. Sherman, 42 Wallaby Way, Sydney',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  address: string;

  @ApiPropertyOptional({
    description: 'Data provider id of the project',
    example: 'a0e1f2d3-4b5c-6d7e-8f9a-b0c1d2e3f4g5',
  })
  @IsString()
  @IsNotEmpty()
  dataProviderId: string;
}
