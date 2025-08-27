import { Inject, Injectable } from '@nestjs/common';
import {
  REVIT_ELEMENT_REPOSITORY,
  RevitElementRepository,
} from '@context/revit-elements/domain/repository/revit-element.repository';
import { RevitElement } from '@context/revit-elements/domain/entities/revit-elements.entity';

@Injectable()
export class GetRevitElementsUseCase {
  constructor(
    @Inject(REVIT_ELEMENT_REPOSITORY)
    private repository: RevitElementRepository,
  ) {}

  execute(projectId: string): Promise<RevitElement[] | null> {
    return this.repository.findAllRevitElements(projectId);
  }
}
