import { Inject, Injectable } from '@nestjs/common';
import {
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '@context/project/domain/repository/project.repository';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';

@Injectable()
export class GetSensorsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private projectRepository: ProjectRepository,
  ) {}

  execute(projectId: string): Promise<Sensor[]> {
    return this.projectRepository.getSensors(projectId);
  }
}
