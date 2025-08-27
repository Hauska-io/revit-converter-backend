import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RevitElementEntity } from '@context/revit-elements/infrastructure/persistence/revit-element.entity';
import { RevitElementRepository as DomainRevitElementRepository } from '@context/revit-elements/domain/repository/revit-element.repository';
import { RevitElement } from '@context/revit-elements/domain/entities/revit-elements.entity';
import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';
import { Category } from '@context/revit-elements/domain/entities/category.enum';
import { MaterialEntity } from '@context/material/infrastructure/persistence/material.entity';

@Injectable()
export class PostgresRevitElementRepository implements DomainRevitElementRepository {
  constructor(
    @InjectRepository(RevitElementEntity)
    private readonly revitElementRepository: Repository<RevitElementEntity>,
    @InjectRepository(MaterialEntity)
    private readonly materialRepository: Repository<MaterialEntity>,
    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private sensorRepository: RealSensorRepository,
  ) {}

  async createRevitElement(
    elementId: string,
    category: Category,
    materials: MaterialEntity[],
    metadata: JsonBColumn,
    sensorsId: string[],
    modelId: string,
  ): Promise<RevitElement> {
    const sensors = await this.sensorRepository.getSensorsById(sensorsId);

    const revitElement = this.revitElementRepository.create({
      uniqueId: elementId,
      category,
      metadata,
      materials,
      sensors: sensors.map(({ id }) => ({ id })),
      modelId,
    });

    const savedRevitElement = await this.revitElementRepository.save(revitElement);

    return new RevitElement(
      savedRevitElement.id,
      savedRevitElement.uniqueId,
      savedRevitElement.modelId,
      savedRevitElement.category,
      savedRevitElement.metadata,
    );
  }

  async findAllRevitElements(projectId: string): Promise<RevitElement[]> {
    const entities = await this.revitElementRepository
      .createQueryBuilder('revit')
      .innerJoin('revit.sensors', 'sensor')
      .where('sensor.project_id = :projectId', { projectId })
      .distinct(true)
      .getMany();

    return entities.map(
      (e) => new RevitElement(e.id, e.uniqueId, e.modelId, e.category, e.metadata),
    );
  }

  async patch(
    id: string,
    patch: Partial<Pick<RevitElement, 'category' | 'metadata' | 'modelId' | 'uniqueId'>>,
  ): Promise<RevitElement> {
    const existing = await this.revitElementRepository.findOne({ where: { id } });

    if (!existing) {
      throw new Error(`RevitElement with id ${id} not found`);
    }

    if (patch.category !== undefined) existing.category = patch.category;
    if (patch.metadata !== undefined) existing.metadata = patch.metadata;
    if (patch.modelId !== undefined) existing.modelId = patch.modelId;
    if (patch.uniqueId !== undefined) existing.uniqueId = patch.uniqueId;

    const updated = await this.revitElementRepository.save(existing);

    return new RevitElement(
      updated.id,
      updated.uniqueId,
      updated.modelId,
      updated.category,
      updated.metadata,
    );
  }

  async reassignMaterial(revitElementId: string, materialId: string): Promise<void> {
    const revitElement = await this.revitElementRepository.findOneOrFail({
      where: { id: revitElementId },
      relations: ['materials'],
    });

    const material = await this.materialRepository.findOneOrFail({
      where: { id: materialId },
    });

    const alreadyAssigned = revitElement.materials.some((m) => m.id === material.id);
    if (!alreadyAssigned) {
      revitElement.materials.push(material);
      await this.revitElementRepository.save(revitElement);
    }
  }
}
