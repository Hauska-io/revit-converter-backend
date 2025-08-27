import { Module } from '@nestjs/common';
import { ProjectController } from '@context/revit-elements/infrastructure/http/controllers/revit-elements.controller';
import { CreateRevitElementUseCase } from '@context/revit-elements/application/use-cases/create-revit-element.use-case';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RevitElementEntity } from '@context/revit-elements/infrastructure/persistence/revit-element.entity';
import { SensorEntity } from '@context/sensor/infrastructure/persistence/sensor.entity';
import { GetRevitElementsUseCase } from '@context/revit-elements/application/use-cases/get-revit-elements.use-case';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { MaterialEntity } from '@context/material/infrastructure/persistence/material.entity';
import { PatchRevitElementUseCase } from './application/use-cases/patch-revit-element.use-case';
import { SensorModule } from '@context/sensor/sensor.module';
import { REVIT_ELEMENT_REPOSITORY } from './domain/repository/revit-element.repository';
import { PostgresRevitElementRepository } from './infrastructure/repository/postgres-revit-element.repository';
import { PostgresSensorRepository } from '@context/sensor/infrastructure/repository/postgres-sensor.repository';
import { POSTGRES_SENSOR_REPOSITORY } from '@context/sensor/domain/repository/real-sensor.repository';
import { ReassignMaterialUseCase } from './application/use-cases/reassign-material.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RevitElementEntity,
      SensorEntity,
      MeasurementsEntity,
      MaterialEntity,
    ]),
    SensorModule,
  ],
  controllers: [ProjectController],
  providers: [
    CreateRevitElementUseCase,
    GetRevitElementsUseCase,
    PatchRevitElementUseCase,
    ReassignMaterialUseCase,
    {
      provide: REVIT_ELEMENT_REPOSITORY,
      useClass: PostgresRevitElementRepository,
    },
    {
      provide: POSTGRES_SENSOR_REPOSITORY,
      useClass: PostgresSensorRepository,
    },
  ],
})
export class RevitElementModule {}
