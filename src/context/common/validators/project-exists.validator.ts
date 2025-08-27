import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { Inject, Injectable } from '@nestjs/common';
import {
  ProjectRepository,
  PROJECT_REPOSITORY,
} from '@context/project/domain/repository/project.repository';

@ValidatorConstraint({ async: true })
@Injectable()
export class ProjectExistsValidator implements ValidatorConstraintInterface {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
  ) {}

  async validate(projectId: string): Promise<boolean> {
    try {
      await this.projectRepository.findById(projectId);
      return true;
    } catch {
      return false;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    return `Project with ID "${args.value}" does not exist`;
  }
}
