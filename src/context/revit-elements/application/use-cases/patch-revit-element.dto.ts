import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { Category } from '@context/revit-elements/domain/entities/category.enum';

export interface PatchRevitElementDto {
  elementId?: string;
  category?: Category;
  modelId?: string;
  revitElementMetadata?: JsonBColumn;
}
