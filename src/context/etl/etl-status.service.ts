import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Project } from '@context/project/infrastructure/persistence/project.entity';
import { EtlStatusEntity } from '@entities/etl-status.entity';
import { InjectRepository } from '@nestjs/typeorm';

type EtlStatus = 'started' | 'in_progress' | 'failed' | 'completed';

interface EtlStatusResponse {
  status: EtlStatus;
  startedAt: Date | null;
  finishedAt: Date | null;
  error: string | null;
}

@Injectable()
export class EtlStatusService {
  private readonly lastErrorByProject = new Map<string, string>();

  constructor(
    @InjectRepository(EtlStatusEntity)
    private readonly etlRepo: Repository<EtlStatusEntity>,
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
  ) {}

  async get(projectId: string): Promise<EtlStatusResponse> {
    const etl = await this.etlRepo.findOne({
      where: { project: { id: projectId } },
      relations: ['project'],
    });
    if (!etl) throw new NotFoundException('ETL status not found for project');

    return {
      status: etl.status as EtlStatus,
      startedAt: etl.createdAt ?? null,
      finishedAt: ['failed', 'completed'].includes(etl.status) ? etl.updatedAt : null,
      error: this.lastErrorByProject.get(projectId) ?? null,
    };
  }

  async markStarted(projectId: string): Promise<EtlStatusResponse> {
    const etl = await this.upsert(projectId, 'started');
    this.lastErrorByProject.delete(projectId);
    return this.toResponse(etl, projectId);
  }

  async markInProgress(projectId: string): Promise<EtlStatusResponse> {
    const etl = await this.upsert(projectId, 'in_progress');
    return this.toResponse(etl, projectId);
  }

  async markFailed(projectId: string, error: string): Promise<EtlStatusResponse> {
    const etl = await this.upsert(projectId, 'failed');
    this.lastErrorByProject.set(projectId, error || 'Unknown error');
    return this.toResponse(etl, projectId);
  }

  async markCompleted(projectId: string): Promise<EtlStatusResponse> {
    const etl = await this.upsert(projectId, 'completed');
    this.lastErrorByProject.delete(projectId);
    return this.toResponse(etl, projectId);
  }

  private async upsert(projectId: string, status: EtlStatus): Promise<EtlStatusEntity> {
    let etl = await this.etlRepo.findOne({
      where: { project: { id: projectId } },
      relations: ['project'],
    });

    if (!etl) {
      const project =
        (await this.projectRepo.findOne({ where: { id: projectId } })) ??
        this.projectRepo.create({ id: projectId } as Project);
      etl = this.etlRepo.create({ project, status });
    } else {
      etl.status = status;
    }

    return this.etlRepo.save(etl);
  }

  private toResponse(etl: EtlStatusEntity, projectId: string): EtlStatusResponse {
    return {
      status: etl.status as EtlStatus,
      startedAt: etl.createdAt ?? null,
      finishedAt: ['failed', 'completed'].includes(etl.status) ? etl.updatedAt : null,
      error: this.lastErrorByProject.get(projectId) ?? null,
    };
  }
}
