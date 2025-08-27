import { Inject, Injectable } from '@nestjs/common';
import {
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '@context/project/domain/repository/project.repository';

@Injectable()
export class CheckIfProjectExistsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private projectRepository: ProjectRepository,
  ) {}

  async execute(projectId: string): Promise<boolean> {
    const project = await this.projectRepository.findById(projectId);
    return !!project;
  }
}
