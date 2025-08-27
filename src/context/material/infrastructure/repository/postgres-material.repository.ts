import { Injectable } from '@nestjs/common';
import { MaterialRepository } from '@context/material/domain/material.repository';
import { Material } from '@context/material/domain/material.domain';
import { InjectRepository } from '@nestjs/typeorm';
import { MaterialEntity } from '../persistence/material.entity';
import { PatchHttpDto } from '../http/dto/patch-http.dto';
import { Repository } from 'typeorm';

@Injectable()
export class PostgresMaterialRepository implements MaterialRepository {
  constructor(
    @InjectRepository(MaterialEntity)
    private readonly repository: Repository<MaterialEntity>,
  ) {}

  async patch(id: string, body: PatchHttpDto): Promise<Material> {
    const material = await this.repository.findOne({ where: { id } });

    if (!material) {
      throw new Error(`Material with id ${id} not found`);
    }

    if (body.materialProperties) {
      material.materialProperties = body.materialProperties;
    }
    if (body.metadata) {
      material.materialMetadata = body.metadata;
    }
    await this.repository.save(material);
    return new Material(
      material.id,
      material.materialProperties,
      material.materialMetadata,
      material.created_at,
      material.updated_at,
    );
  }
}
