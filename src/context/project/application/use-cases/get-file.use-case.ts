import { File } from '@context/files/domain/file.domain';
import { FileRepository } from '@context/files/domain/file.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GetFileUseCase {
  constructor(private readonly repository: FileRepository) {}

  async execute(id: string): Promise<File | null> {
    const file = await this.repository.getFile(id);
    if (!file) {
      return null;
    }
    return new File(
      file.id,
      file.originalName,
      file.extension,
      file.cid,
      file.projectId,
      file.rawResponse,
      file.ipfsRawResponse,
      file.type,
      file.createdAt,
      file.updatedAt,
    );
  }
}
