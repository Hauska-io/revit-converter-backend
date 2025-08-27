import { Injectable } from '@nestjs/common';
import { FileRepository } from '../domain/file.repository';

@Injectable()
export class FindProjectCidsUseCase {
  constructor(private repository: FileRepository) {}

  async execute(
    projectId: string,
  ): Promise<{ cid: string; createdAt: string; originalName: string }[] | null> {
    return await this.repository.getCidsByProjectId(projectId);
  }
}
