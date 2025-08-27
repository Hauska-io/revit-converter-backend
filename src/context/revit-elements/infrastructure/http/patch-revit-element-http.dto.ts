import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { PatchRevitElementDto } from '@context/revit-elements/application/use-cases/patch-revit-element.dto';
import { Category } from '@context/revit-elements/domain/entities/category.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsEnum, IsObject, IsString } from 'class-validator';

export class PatchRevitElementHttpDto implements PatchRevitElementDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  elementId?: string;

  @ApiPropertyOptional({ enum: Category })
  @IsOptional()
  @IsEnum(Category)
  category?: Category;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  revitElementMetadata?: JsonBColumn;
}
