import { Inject, Injectable } from '@nestjs/common';
import { Project } from '@context/project/domain/entities/project.entity';
import {
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '@context/project/domain/repository/project.repository';

@Injectable()
export class CreateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private projectRepository: ProjectRepository,
  ) {}

  execute(
    dataProviderProjectId: string,
    name: string,
    address: string,
    dataProviderId: string,
  ): Promise<Project> {
    return this.projectRepository.createProject(
      dataProviderProjectId,
      name,
      address,
      dataProviderId,
    );
  }
}
