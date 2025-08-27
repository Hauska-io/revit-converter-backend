import { Inject, Injectable } from '@nestjs/common';
import {} from '@context/revit-elements/domain/repository/revit-element.repository';
import { MATERIAL_REPOSITORY, MaterialRepository } from '../domain/material.repository';
import { PatchDto } from './patch.dto';
import { Material } from '../domain/material.domain';

@Injectable()
export class PatchMaterialUseCase {
  constructor(
    @Inject(MATERIAL_REPOSITORY)
    private repository: MaterialRepository,
  ) {}

  async execute(id: string, materialDto: PatchDto): Promise<Material> {
    const { materialProperties, metadata } = materialDto;

    const patch = {
      materialProperties: materialProperties,
      metadata: metadata,
    };

    return await this.repository.patch(id, patch);
  }
}
