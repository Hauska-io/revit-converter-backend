import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { MaterialEntity } from '@context/material/infrastructure/persistence/material.entity';
import { RevitElement } from '@context/revit-elements/domain/entities/revit-elements.entity';

export const REVIT_ELEMENT_REPOSITORY = Symbol('RevitElementRepository');

export abstract class RevitElementRepository {
  abstract createRevitElement(
    element_id: string,
    category: string,
    materials: MaterialEntity[],
    metadata: JsonBColumn,
    sensorsId: string[],
    modelId: string,
  ): Promise<RevitElement>;

  abstract findAllRevitElements(projectId: string): Promise<RevitElement[]>;

  abstract patch(
    id: string,
    patch: Partial<Pick<RevitElement, 'category' | 'metadata' | 'modelId' | 'uniqueId'>>,
  ): Promise<RevitElement>;

  abstract reassignMaterial(revitElementId: string, materialId: string): Promise<void>;
}
