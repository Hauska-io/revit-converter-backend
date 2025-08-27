import { Inject, Injectable } from '@nestjs/common';
import {
  REVIT_ELEMENT_REPOSITORY,
  RevitElementRepository,
} from '@context/revit-elements/domain/repository/revit-element.repository';

@Injectable()
export class ReassignMaterialUseCase {
  constructor(
    @Inject(REVIT_ELEMENT_REPOSITORY)
    private repository: RevitElementRepository,
  ) {}

  async execute(revitElementId: string, materialId: string) {
    await this.repository.reassignMaterial(revitElementId, materialId);
  }
}
