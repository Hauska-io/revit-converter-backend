import { Injectable } from '@nestjs/common';
import { FxLandPinResponse } from '../interfaces/ipfs-pin-response.interface';
import { FileRepository } from '@context/files/domain/file.repository';

@Injectable()
export class SaveFileResponseUseCase {
  constructor(private readonly repository: FileRepository) {}

  async execute(
    fxLandPinResponse: FxLandPinResponse,
    projectId: string,
    originalName: string,
    extension: string,
    cid: string,
    ipfsRawResponse: string,
  ): Promise<void> {
    await this.repository.createFile(
      originalName,
      extension,
      cid,
      projectId,
      JSON.stringify(fxLandPinResponse),
      ipfsRawResponse,
    );
  }
}
