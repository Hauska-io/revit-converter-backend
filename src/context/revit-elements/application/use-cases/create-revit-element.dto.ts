import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { Category } from '@context/revit-elements/domain/entities/category.enum';

export class MaterialDto {
  materialMetadata: JsonBColumn;
  materialProperties: JsonBColumn;
}
export interface CreateRevitElementInput {
  uniqueId: string;
  category: Category;
  modelId: string;
  revitElementMetadata: JsonBColumn;
  linkedSensorIds: string[];

  materials: MaterialDto[];
}
