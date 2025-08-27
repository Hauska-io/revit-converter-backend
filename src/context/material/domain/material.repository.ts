import { Material } from './material.domain';

export const MATERIAL_REPOSITORY = Symbol('MaterialRepository');

interface Body {
  materialProperties?: Material['materialProperties'];
  metadata?: Material['metadata'];
}

export abstract class MaterialRepository {
  abstract patch(id: string, body: Body): Promise<Material>;
}
