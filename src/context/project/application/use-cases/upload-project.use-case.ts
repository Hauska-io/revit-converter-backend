import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FormData } from 'undici';
import { IpfsFileMetadata } from '../interfaces/ipfs-file-metadata.interface';

@Injectable()
export class UploadProjectUseCase {
  constructor(private readonly configService: ConfigService) {}

  async execute(file: Express.Multer.File): Promise<IpfsFileMetadata> {
    const ipfsBaseUrl = this.configService.getOrThrow<string>('IPFS_BASE_URL');
    const authToken = this.configService.getOrThrow<string>('FX_LAND_AUTH_TOKEN');

    const form = new FormData();
    form.append('file', new File([file.buffer], file.originalname, { type: file.mimetype }));

    const response = await fetch(`${ipfsBaseUrl}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      body: form as any,
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Upload failed: ${response.statusText}`);
    }

    const data = (await response.json()) as IpfsFileMetadata;

    return data;
  }
}
