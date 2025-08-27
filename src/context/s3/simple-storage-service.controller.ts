import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { S3Service } from './simple-storage-service';

@ApiTags('S3')
@Controller('s3')
export class SimpleStorageServiceController {
  constructor(private readonly s3eService: S3Service) {}

  @HttpCode(200)
  @Get('presigned-url')
  @ApiOperation({ summary: 'Generate a temporal presigned S3 url' })
  @ApiQuery({
    name: 'projectId',
    required: true,
    type: String,
    description: 'Project ID that belongs to the file',
  })
  @ApiQuery({
    name: 'originalName',
    required: true,
    type: String,
    description: 'File name with its extension',
  })
  @ApiQuery({
    name: 'mimeType',
    required: true,
    type: String,
    description: 'MIME Type (example: application/pdf)',
  })
  async s3url(
    @Query('projectId') projectId: string,
    @Query('originalName') originalName: string,
    @Query('mimeType') mimeType: string,
  ) {
    return await this.s3eService.getPresignedUrl(originalName, mimeType, projectId);
  }
}
