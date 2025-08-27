import { Inject, Injectable } from '@nestjs/common';
import { Project } from '@context/project/domain/entities/project.entity';
import {
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '@context/project/domain/repository/project.repository';
import { FilterProjectDto } from '../dto/filters-project.dto';

@Injectable()
export class GetProjectsWithFiltersUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private projectRepository: ProjectRepository,
  ) {}

  execute(filters: FilterProjectDto): Promise<Project[]> {
    return this.projectRepository.findProjectsWithFilters(filters);
  }
}
