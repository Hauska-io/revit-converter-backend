import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { fetch } from 'undici';
import { GetFileUseCase } from './get-file.use-case';

@Injectable()
export class DownloadFileFromIpfsUseCase {
  constructor(
    private readonly configService: ConfigService,
    private readonly getFile: GetFileUseCase,
  ) {}

  async execute(
    cid: string,
  ): Promise<{ buffer: Buffer; contentType: string; originalName: string }> {
    const ipfsBaseUrl = this.configService.getOrThrow<string>('IPFS_BASE_URL');
    const authToken = this.configService.getOrThrow<string>('FX_LAND_AUTH_TOKEN');

    const file = await this.getFile.execute(cid);

    if (!file) {
      throw new NotFoundException(`File with cid ${cid} not found`);
    }
    const response = await fetch(`${ipfsBaseUrl}/gateway/${cid}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Download failed: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type') ?? 'application/octet-stream';
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return { buffer, contentType, originalName: file.originalName };
  }
}
