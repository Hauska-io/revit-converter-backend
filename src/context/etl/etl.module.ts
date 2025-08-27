import { Module } from '@nestjs/common';
import { IngestDataUseCase } from './application/provider-a/ingest-data.use-case';
import { InCsvRepository } from './infrastructure/repository/provider-a/in-csv.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { TransformDataUseCase } from './application/provider-a/transform-data.use-case';
import { LoadDataUseCase } from './application/provider-a/load-data.use-case copy';
import { SensorsMeasurementsEntity } from '@entities/sensors-measurements.entity';
import { RunEtlInBackgroundUseCase } from './application/provider-a/run-etl-in-background.use-case';
import { EtlRepository } from './domain/etl/etl.repository';
import { EtlStatusService } from './etl-status.service';
import { EtlStatusEntity } from '@entities/etl-status.entity';
import { Project } from '@context/project/infrastructure/persistence/project.entity';
import { EtlInMemoryCounterService } from './etl-inmemory-counter.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MeasurementsEntity,
      SensorsMeasurementsEntity,
      EtlStatusEntity,
      Project,
    ]),
  ],
  providers: [
    InCsvRepository,
    IngestDataUseCase,
    TransformDataUseCase,
    LoadDataUseCase,
    RunEtlInBackgroundUseCase,
    EtlStatusService,
    EtlInMemoryCounterService,
    {
      provide: EtlRepository,
      useExisting: InCsvRepository,
    },
  ],
  exports: [
    IngestDataUseCase,
    TransformDataUseCase,
    LoadDataUseCase,
    EtlRepository,
    RunEtlInBackgroundUseCase,
    EtlStatusService,
    EtlInMemoryCounterService,
  ],
})
export class EtlModule {}
