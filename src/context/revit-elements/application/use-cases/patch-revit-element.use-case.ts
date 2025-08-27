import { Inject, Injectable } from '@nestjs/common';
import {
  REVIT_ELEMENT_REPOSITORY,
  RevitElementRepository,
} from '@context/revit-elements/domain/repository/revit-element.repository';
import { PatchRevitElementDto } from './patch-revit-element.dto';

@Injectable()
export class PatchRevitElementUseCase {
  constructor(
    @Inject(REVIT_ELEMENT_REPOSITORY)
    private repository: RevitElementRepository,
  ) {}

  async execute(id: string, revitElementDto: PatchRevitElementDto) {
    const { elementId, category, modelId, revitElementMetadata } = revitElementDto;

    const patch = {
      category,
      metadata: revitElementMetadata,
      modelId,
      elementId,
    };

    return this.repository.patch(id, patch);
  }
}
