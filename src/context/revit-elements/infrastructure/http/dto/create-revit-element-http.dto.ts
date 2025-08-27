import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsObject,
  IsOptional,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateRevitElementInput } from '@context/revit-elements/application/use-cases/create-revit-element.dto';
import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { Category } from '@context/revit-elements/domain/entities/category.enum';
import { Type } from 'class-transformer';

export class MaterialEntityHttpDto {
  @ApiPropertyOptional({
    description: 'Material metadata',
    example: { thermalExpansionCoefficient: 0.000012 },
  })
  @IsOptional()
  @IsObject()
  materialMetadata: JsonBColumn;

  @ApiPropertyOptional({
    description: 'Material properties',
    example: { friction: 0.5, density: 2500 },
  })
  @IsOptional()
  @IsObject()
  materialProperties: JsonBColumn;
}

export class CreateRevitElementHttpDto implements CreateRevitElementInput {
  @ApiProperty({
    description: 'Element ID',
    example: '24c1ecf4-127d-4525-948a-9f999b5bc5ef',
  })
  @IsNotEmpty()
  @IsString()
  uniqueId: string;

  @ApiProperty({
    description: 'Model ID',
    example: '25ecf74d-e275-45b7-8788-08349a719b30',
  })
  @IsNotEmpty()
  @IsString()
  modelId: string;

  @ApiProperty({
    description: 'Category of the element',
    example: Category.Walls,
    enum: Category,
    enumName: 'Category',
  })
  @IsNotEmpty()
  @IsEnum(Category, { message: 'category must be a valid Category enum value' })
  category: Category;

  // @ApiPropertyOptional({
  //   description: 'Material properties',
  //   example: { thermalExpansionCoefficient: 0.000012 },
  // })
  // @IsOptional()
  // @IsObject()
  // material_properties: JsonBColumn;
  @ApiPropertyOptional({
    description: 'Material properties',
    example: { thermalExpansionCoefficient: 0.000012 },
  })
  @IsOptional()
  @IsObject()
  revitElementMetadata: JsonBColumn;

  @ApiProperty({
    description: 'Linked sensor IDs',
    example: ['7635dbf8-5ebf-4f0a-b71e-a7639ec8ac74', '8d56e7a0-f150-4655-b715-c0ac1c186c03'],
  })
  @IsArray()
  @IsString({ each: true })
  linkedSensorIds: string[];

  @ApiPropertyOptional({
    description: 'Array of materials',
    type: [MaterialEntityHttpDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MaterialEntityHttpDto)
  materials: MaterialEntityHttpDto[];
}
