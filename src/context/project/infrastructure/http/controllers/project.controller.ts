import {
  Controller,
  Body,
  Post,
  HttpCode,
  Get,
  Query,
  Param,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery, ApiParam } from '@nestjs/swagger';
import { CreateProjectDto } from '@context/project/infrastructure/http/dto/create-project.dto';
import { CreateProjectUseCase } from '@context/project/application/use-cases/create-project.use-case';
import { Project } from '@context/project/domain/entities/project.entity';
import { GetProjectsWithFiltersUseCase } from '@context/project/application/use-cases/get-projects-with-filters.use-case';
import { FilterProjectHttpDto } from '../dto/get-projects-with-filters-http.dto';
import { GetSensorsUseCase } from '@context/project/application/use-cases/get-sensors.use-case';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import { UploadAndPinToIpfsUseCase } from '@context/project/application/use-cases/upload-and-pin-to-ipfs.use-case';
import { DownloadFileFromIpfsUseCase } from '@context/project/application/use-cases/download-file-from-ipfs.use-case';
import type { Response } from 'express';
import { CheckIfProjectExistsUseCase } from '@context/project/application/use-cases/check-project-exists.use-case';
import { FindProjectCidsUseCase } from '@context/files/application/find-projects-cid.use-case';
import { EtlStatusService } from '@context/etl/etl-status.service';
import { ApiProperty } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project as ProjectEntity } from '../../persistence/project.entity';
export class EtlStatusHttpDto {
  @ApiProperty({ enum: ['started', 'in_progress', 'failed', 'completed'] })
  status: 'started' | 'in_progress' | 'failed' | 'completed';

  @ApiProperty({ type: String, nullable: true, description: 'ISO date when ETL started' })
  startedAt: string | null;

  @ApiProperty({ type: String, nullable: true, description: 'ISO date when ETL finished/failed' })
  finishedAt: string | null;

  @ApiProperty({ type: String, nullable: true })
  error: string | null;
}

@ApiTags('Project')
@Controller('projects')
export class ProjectController {
  constructor(
    private readonly createProject: CreateProjectUseCase,
    private readonly getProjectsWithFilters: GetProjectsWithFiltersUseCase,
    private readonly getSensors: GetSensorsUseCase,
    private readonly uploadAndPinToIpfs: UploadAndPinToIpfsUseCase,
    private readonly downloadFileFromIpfs: DownloadFileFromIpfsUseCase,
    private readonly checkIfProject: CheckIfProjectExistsUseCase,
    private readonly findProjectCids: FindProjectCidsUseCase,
    private readonly etlStatusService: EtlStatusService,
    @InjectRepository(ProjectEntity)
    private readonly projectRepo: Repository<ProjectEntity>,
  ) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a project' })
  @ApiBody({ type: CreateProjectDto })
  get(@Body() body: CreateProjectDto) {
    const { name, address, dataProviderId, providerProjectId } = body;
    return this.createProject.execute(providerProjectId, name, address, dataProviderId);
  }

  @Get()
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all projects with filters' })
  @ApiQuery({
    name: 'id',
    required: false,
    description: 'Filter by project ID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Filter by project name',
    type: String,
    example: 'My Project',
  })
  @ApiQuery({
    name: 'address',
    required: false,
    description: 'Filter by project address',
    type: String,
    example: '123 Main St',
  })
  getAllProjectsWithFilters(@Query() filters: FilterProjectHttpDto): Promise<Project[]> {
    return this.getProjectsWithFilters.execute(filters);
  }

  @Get(':projectId/sensors')
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all sensors linked with the project' })
  getProjectSensors(@Param('projectId') projectId: string): Promise<Sensor[]> {
    return this.getSensors.execute(projectId);
  }

  @Get(':projectId/model/:cid')
  @HttpCode(200)
  @ApiOperation({ summary: 'Download file from IPFS by CID' })
  @ApiParam({ name: 'projectId', required: true, description: 'Project UUID', type: String })
  @ApiParam({ name: 'cid', required: true, description: 'IPFS CID of the file', type: String })
  async downloadFile(
    @Param('projectId') projectId: string,
    @Param('cid') cid: string,
    @Res() res: Response,
  ): Promise<void> {
    const projectExists = await this.checkIfProject.execute(projectId);
    if (!projectExists) {
      throw new NotFoundException(`Project with ID ${projectId} does not exist.`);
    }
    const { buffer, contentType, originalName } = await this.downloadFileFromIpfs.execute(cid);

    res
      .status(200)
      .setHeader('Content-Type', contentType)
      .setHeader('Content-Disposition', `attachment; filename="${originalName}"`)
      .send(buffer);
  }

  @Get(':projectId/cid')
  @HttpCode(200)
  @ApiOperation({ summary: 'Find CID of projects' })
  @ApiParam({ name: 'projectId', required: true, description: 'Project UUID', type: String })
  async findCid(@Param('projectId') projectId: string) {
    const projectExists = await this.checkIfProject.execute(projectId);
    if (!projectExists) {
      throw new NotFoundException(`Project with ID ${projectId} does not exist.`);
    }
    const projectCids = await this.findProjectCids.execute(projectId);

    if (!projectCids) {
      throw new NotFoundException(`No CID found for project with ID ${projectId}.`);
    }

    return projectCids;
  }

  @Get(':projectId/etl-status')
  @HttpCode(200)
  @ApiOperation({ summary: 'Get ETL status for a project' })
  @ApiParam({ name: 'projectId', required: true, description: 'Project UUID', type: String })
  async getEtlStatus(@Param('projectId') projectId: string): Promise<EtlStatusHttpDto> {
    const projectExists = await this.checkIfProject.execute(projectId);
    if (!projectExists) {
      throw new NotFoundException(`Project with ID ${projectId} does not exist.`);
    }

    const status = await this.etlStatusService.get(projectId);
    return {
      status: status.status,
      startedAt: status.startedAt ? status.startedAt.toISOString() : null,
      finishedAt: status.finishedAt ? status.finishedAt.toISOString() : null,
      error: status.error,
    };
  }

  @Get('historical/:projectId')
  @HttpCode(200)
  @ApiOperation({ summary: 'Get projects by parent project id' })
  @ApiParam({ name: 'projectId', required: true, description: 'Parent Project UUID', type: String })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getByParent(@Param('projectId') projectId: string): Promise<any> {
    return await this.projectRepo
      .createQueryBuilder('p')
      .where('p.parent_id = :projectId', { projectId })
      .orderBy('p.created_at', 'DESC')
      .getMany();
  }
}
