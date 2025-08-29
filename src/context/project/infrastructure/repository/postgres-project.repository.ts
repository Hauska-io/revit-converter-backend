import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectRepository as DomainProjectRepository } from '@context/project/domain/repository/project.repository';
import { Project as DomainProject } from '@context/project/domain/entities/project.entity';
import { Project } from '@context/project/infrastructure/persistence/project.entity';
import { FilterProjectHttpDto } from '@context/project/infrastructure/http/dto/get-projects-with-filters-http.dto';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';
import { AirSensorUnit } from '@context/sensor/domain/enum/sensor.enum';
import * as path from 'path';
import { RunEtlInBackgroundUseCase } from '@context/etl/application/provider-a/run-etl-in-background.use-case';
import { DataProviderEntity } from '@context/data-provider/infrastructure/persistence/data-providers.entity';
import { EtlStatusService } from '@context/etl/etl-status.service';
import { EtlInMemoryCounterService } from '@context/etl/etl-inmemory-counter.service';
import { EtlInlineService } from './etl-inline.service';

@Injectable()
export class PostgresProjectRepository implements DomainProjectRepository {
  private readonly logger = new Logger(PostgresProjectRepository.name);
  private readonly csvPaths: string[] = [
    path.join(process.cwd(), 'data', 'bath_EMY.csv'),
    path.join(process.cwd(), 'data', 'GARG_EMY.csv'),
    path.join(process.cwd(), 'data', 'KZNA_EMY.csv'),
    path.join(process.cwd(), 'data', 'OFFC_EMY.csv'),
    path.join(process.cwd(), 'data', 'YPN_EMY.csv'),
    path.join(process.cwd(), 'data', 'YPN2_EMY.csv'),
    path.join(process.cwd(), 'data', 'YPN3_EMY.csv'),
    path.join(process.cwd(), 'data', 'STUDY_EMY.csv'),
    path.join(process.cwd(), 'data', 'KZNA2_EMY.csv'),
    path.join(process.cwd(), 'data', 'ATTC_EMY.csv'),
    path.join(process.cwd(), 'data', 'BASE_EMY.csv'),
    path.join(process.cwd(), 'data', 'KITC_EMY.csv'),
    path.join(process.cwd(), 'data', 'YARD_EMY.csv'),
    path.join(process.cwd(), 'data', 'YARD2_EMY.csv'),
    path.join(process.cwd(), 'data', 'YARD3_EMY.csv'),
    path.join(process.cwd(), 'data', 'YARD4_EMY.csv'),
  ];

  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private sensorRepository: RealSensorRepository,
    private readonly runEtlInBackground: RunEtlInBackgroundUseCase,
    private readonly etlStatusService: EtlStatusService,
    private readonly etlCounter: EtlInMemoryCounterService,
    private readonly etlInline: EtlInlineService,
  ) {}

  async createProject(
    dataProviderProjectId: string,
    name: string,
    address: string,
    dataProviderId: string,
  ): Promise<DomainProject> {
    // const fakeExistingProjectId = '8c9daeee-0e3e-4084-9a8d-8bc32106c8fa';

    // if (dataProviderProjectId !== fakeExistingProjectId) {
    //   throw new NotFoundException(`Data provider with ID ${dataProviderProjectId} not found.`);
    // }

    const projectEntity = this.projectRepository.create({
      // id: fakeExistingProjectId,
      name,
      address,
      dataProvider: { id: dataProviderId } as DataProviderEntity,
    });

    const savedProject = await this.projectRepository.save(projectEntity);
    await this.etlStatusService.markInProgress(savedProject.id);

    // const sensorsWithFilePaths: { sensorId: string; filePath: string }[] = [];

    const totalJobs = this.csvPaths.length;
    await this.etlStatusService.markInProgress(savedProject.id);
    this.etlCounter.init(savedProject.id, totalJobs);

    // for (const filePath of this.csvPaths) {
    //   const locationName = path.basename(filePath, '.csv');

    //   const sensor = {
    //     metaData: {
    //       model: 'SENSOR MK9',
    //       type: 'temperature',
    //     },
    //     magnitude: 'temperature',
    //     unitsMeasurements: [
    //       AirSensorUnit.Temperature,
    //       AirSensorUnit.Humidity,
    //       AirSensorUnit.Pressure,
    //     ],
    //     projectId: savedProject.id,
    //     location: {
    //       name: locationName,
    //       latitude: 40.7128,
    //       longitude: -74.006,
    //       altitude: 15.5,
    //     },
    //   };

    //   const savedSensor = await this.sensorRepository.createSensor(sensor);
    //   // this.runEtlInBackground.run(savedProject.id, savedSensor.id, filePath);
    //   sensorsWithFilePaths.push({
    //     sensorId: savedSensor.id,
    //     filePath,
    //   });
    // }

    // try {
    //   await this.runPool(sensorsWithFilePaths, 3, async ({ sensorId, filePath }) => {
    //     await this.etlInline.processFile(savedProject.id, sensorId, filePath);
    //   });

    //   await this.etlStatusService.markCompleted?.(savedProject.id); // si existe
    // } catch (err) {
    //   await this.etlStatusService.markFailed?.(savedProject.id, String(err)); // si existe
    //   throw err;
    // }

    setImmediate(() => {
      void this.kickoffEtl(savedProject.id);
    });

    return new DomainProject(
      savedProject.id,
      savedProject.name,
      savedProject.address,
      dataProviderId,
    );
  }

  async findProjectsWithFilters(filters: FilterProjectHttpDto): Promise<DomainProject[]> {
    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.dataProvider', 'dataProvider');

    if (filters.name) {
      queryBuilder.andWhere('project.name = :name', {
        name: `${filters.name}`,
      });
    } else if (filters.address) {
      queryBuilder.andWhere('project.address = :address', {
        address: `${filters.address}`,
      });
    } else if (filters.id) {
      queryBuilder.andWhere('project.id = :id', {
        id: filters.id,
      });
    }

    const projects = await queryBuilder.getMany();

    if (projects.length === 0) {
      throw new NotFoundException(
        `No projects found with the provided filters: ${JSON.stringify(filters)}`,
      );
    }
    return projects.map(
      (project) =>
        new DomainProject(project.id, project.name, project.address, project.dataProvider.id),
    );
  }

  async getSensors(projectId: string): Promise<Sensor[]> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ['sensors'],
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found.`);
    }

    return project.sensors.map(
      (sensor) =>
        new Sensor(
          sensor.id,
          JSON.stringify(sensor.metaData),
          sensor.project_id,
          sensor.magnitude,
          sensor.location,
          sensor.unitsMeasurements,
          sensor.isIndoor,
        ),
    );
  }

  async findById(id: string): Promise<DomainProject> {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: ['dataProvider'],
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found.`);
    }

    return new DomainProject(project.id, project.name, project.address, project.dataProvider.id);
  }

  async runPool<T>(items: T[], limit: number, handler: (item: T) => Promise<void>) {
    let i = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (true) {
        const idx = i++;
        if (idx >= items.length) break;
        await handler(items[idx]);
      }
    });
    await Promise.all(workers);
  }

  private async kickoffEtl(projectId: string) {
    try {
      const totalJobs = this.csvPaths.length;
      this.etlCounter.init(projectId, totalJobs);
      await this.etlStatusService.markInProgress(projectId);

      const sensorsWithFilePaths: { sensorId: string; filePath: string }[] = [];
      for (const filePath of this.csvPaths) {
        const locationName = path.basename(filePath, '.csv');
        const savedSensor = await this.sensorRepository.createSensor({
          metaData: { model: 'SENSOR MK9', type: 'temperature' },
          magnitude: 'temperature',
          unitsMeasurements: [
            AirSensorUnit.Temperature,
            AirSensorUnit.Humidity,
            AirSensorUnit.Pressure,
          ],
          projectId,
          location: { name: locationName, latitude: 40.7128, longitude: -74.006, altitude: 15.5 },
        });
        sensorsWithFilePaths.push({ sensorId: savedSensor.id, filePath });
      }

      await this.runPool(sensorsWithFilePaths, 3, async ({ sensorId, filePath }) => {
        await this.etlInline.processFile(projectId, sensorId, filePath);
      });

      await this.etlStatusService.markCompleted?.(projectId);
    } catch (err) {
      await this.etlStatusService.markFailed?.(projectId, String(err));
    }
  }
}
