import { Project } from '@context/project/domain/entities/project.entity';
import { FilterProjectDto } from '@context/project/application/dto/filters-project.dto';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');
export abstract class ProjectRepository {
  abstract createProject(
    dataProviderProjectId: string,
    name: string,
    address: string,
    dataProviderId: string,
  ): Promise<Project>;
  abstract findById(id: string): Promise<Project>;
  abstract findProjectsWithFilters(filters: FilterProjectDto): Promise<Project[]>;
  abstract getSensors(projectId: string): Promise<Sensor[]>;
}
