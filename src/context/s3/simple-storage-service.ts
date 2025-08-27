import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service {
  private readonly region: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly bucket: string;
  private readonly tempFolder: string;
  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.getOrThrow('AWS_REGION');
    this.accessKeyId = this.configService.getOrThrow('AWS_ACCESS_KEY_ID');
    this.secretAccessKey = this.configService.getOrThrow('AWS_SECRET_ACCESS_KEY');
    this.bucket = this.configService.getOrThrow('S3_BUCKET_NAME');
    this.tempFolder = this.configService.getOrThrow('AWS_S3_TEMP_FOLDER');
  }

  async getPresignedUrl(key: string, contentType: string, projectId: string) {
    const s3 = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
    });
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: `${this.tempFolder}/${key}`,
      ContentType: contentType,
      Metadata: {
        projectId,
      },
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 60 }); // 60 seconds

    return url;
  }
}
