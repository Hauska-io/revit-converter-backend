import { forwardRef, Module } from '@nestjs/common';
import { PROJECT_REPOSITORY } from './domain/repository/project.repository';
import { ProjectController } from './infrastructure/http/controllers/project.controller';
import { CreateProjectUseCase } from './application/use-cases/create-project.use-case';
import { PostgresProjectRepository } from './infrastructure/repository/postgres-project.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './infrastructure/persistence/project.entity';
import { GetProjectsWithFiltersUseCase } from './application/use-cases/get-projects-with-filters.use-case';
import { GetSensorsUseCase } from './application/use-cases/get-sensors.use-case';
import { EtlModule } from '@context/etl/etl.module';
import { SensorModule } from '@context/sensor/sensor.module';
import { RunEtlInBackgroundUseCase } from '@context/etl/application/provider-a/run-etl-in-background.use-case';
import { UploadProjectUseCase } from './application/use-cases/upload-project.use-case';
import { UploadAndPinToIpfsUseCase } from './application/use-cases/upload-and-pin-to-ipfs.use-case';
import { PinFileUseCase } from './application/use-cases/pin-file.use-case';
import { DownloadFileFromIpfsUseCase } from './application/use-cases/download-file-from-ipfs.use-case';
import { SaveFileResponseUseCase } from './application/use-cases/save-file-response.use-case';
import { FilesModule } from '@context/files/files.module';
import { CheckIfProjectExistsUseCase } from './application/use-cases/check-project-exists.use-case';
import { GetFileUseCase } from './application/use-cases/get-file.use-case';
import { EtlInlineService } from './infrastructure/repository/etl-inline.service';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { SensorsMeasurementsEntity } from '@entities/sensors-measurements.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, MeasurementsEntity, SensorsMeasurementsEntity]),
    EtlModule,
    forwardRef(() => SensorModule),
    EtlModule,
    FilesModule,
  ],
  controllers: [ProjectController],
  providers: [
    CreateProjectUseCase,
    GetProjectsWithFiltersUseCase,
    GetSensorsUseCase,
    RunEtlInBackgroundUseCase,
    UploadProjectUseCase,
    UploadAndPinToIpfsUseCase,
    PinFileUseCase,
    DownloadFileFromIpfsUseCase,
    SaveFileResponseUseCase,
    CheckIfProjectExistsUseCase,
    GetFileUseCase,
    EtlInlineService,
    {
      provide: PROJECT_REPOSITORY,
      useClass: PostgresProjectRepository,
    },
  ],
  exports: [PROJECT_REPOSITORY],
})
export class ProjectModule {}
