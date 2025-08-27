import { Injectable } from '@nestjs/common';
import { IpfsFileMetadata } from '../interfaces/ipfs-file-metadata.interface';
import { FxLandPinResponse } from '../interfaces/ipfs-pin-response.interface';
import { UploadProjectUseCase } from './upload-project.use-case';
import { PinFileUseCase } from './pin-file.use-case';
import { SaveFileResponseUseCase } from './save-file-response.use-case';

@Injectable()
export class UploadAndPinToIpfsUseCase {
  constructor(
    private readonly uploadProject: UploadProjectUseCase,
    private readonly pinFile: PinFileUseCase,
    private readonly saveFileResponse: SaveFileResponseUseCase,
  ) {}

  async execute(projectId: string, file: Express.Multer.File): Promise<FxLandPinResponse> {
    const ipfsFileMetadata: IpfsFileMetadata = await this.uploadProject.execute(file);
    const pinResponse = await this.pinFile.execute(ipfsFileMetadata.cid, file.originalname);
    await this.saveFileResponse.execute(
      pinResponse,
      projectId,
      file.originalname,
      file.mimetype,
      ipfsFileMetadata.cid,
      JSON.stringify(ipfsFileMetadata),
    );
    return pinResponse;
  }
}
