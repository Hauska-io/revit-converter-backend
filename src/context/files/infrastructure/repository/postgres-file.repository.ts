import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileRepository } from '@context/files/domain/file.repository';
import { FileEntity } from '../persistence/file.entity';
import { File, FileType } from '@context/files/domain/file.domain';

@Injectable()
export class PostgresFileRepository implements FileRepository {
  constructor(
    @InjectRepository(FileEntity)
    private readonly repository: Repository<FileEntity>,
  ) {}

  async createFile(
    originalName: string,
    extension: string,
    cid: string,
    projectId: string,
    rawResponse: string,
    ipfsRawResponse: string,
  ): Promise<File> {
    const file = this.repository.create({
      originalName,
      extension,
      cid,
      project: { id: projectId },
      rawResponse,
      ipfsRawResponse,
    });

    const savedFile = await this.repository.save(file);

    return new File(
      savedFile.id,
      savedFile.originalName,
      savedFile.extension,
      savedFile.cid,
      savedFile.project.id,
      savedFile.rawResponse,
      file.ipfsRawResponse,
      FileType.MODEL,
      savedFile.createdAt,
      savedFile.updatedAt,
    );
  }

  async getCidsByProjectId(
    projectId: string,
  ): Promise<{ cid: string; createdAt: string; originalName: string }[] | null> {
    const rows = await this.repository
      .createQueryBuilder('file')
      .select('file.cid', 'cid')
      .addSelect('file.created_at', 'createdAt')
      .addSelect('file.original_name', 'originalName')
      .where('file.project_id = :projectId', { projectId })
      .orderBy('file.cid', 'ASC')
      .addOrderBy('file.created_at', 'DESC')
      .distinctOn(['file.cid'])
      .getRawMany();

    return rows.map(
      ({
        cid,
        createdAt,
        originalName,
      }: {
        cid: string;
        createdAt: string;
        originalName: string;
      }) => ({ cid, createdAt, originalName }),
    );
  }

  async getFile(cid: string): Promise<File | null> {
    const file = await this.repository.findOne({
      where: { cid },
      relations: ['project'],
    });

    if (!file) {
      return null;
    }
    return new File(
      file.id,
      file.originalName,
      file.extension,
      file.cid,
      file.project.id,
      file.rawResponse,
      file.ipfsRawResponse,
      file.type,
      file.createdAt,
      file.updatedAt,
    );
  }
}
