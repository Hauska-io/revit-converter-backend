import { Controller, Post, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { v4 as uuid } from 'uuid';
@ApiTags('Files')
@Controller('files')
export class FilesController {
  @Post('ipfs')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return {
      message: 'File uploaded to mock ipfs',
      CID: uuid(),
      metadata: {
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      },
    };
  }

  @Post('functionland')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'modelFile', maxCount: 1 },
      { name: 'metadataFile', maxCount: 1 },
    ]),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        modelFile: {
          type: 'string',
          format: 'binary',
        },
        metadataFile: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  uploadMultipleFiles(
    @UploadedFiles()
    files: {
      modelFile?: Express.Multer.File[];
      metadataFile?: Express.Multer.File[];
    },
  ) {
    const modelFile = files.modelFile?.[0];
    const metadataFile = files.metadataFile?.[0];

    if (!modelFile || !metadataFile) {
      throw new Error('Both files are required');
    }

    return {
      message: 'Files uploaded to mock ipfs',
      CID: uuid(),
      files: [
        {
          type: 'modelFile',
          originalName: modelFile.originalname,
          mimetype: modelFile.mimetype,
          size: modelFile.size,
        },
        {
          type: 'metadataFile',
          originalName: metadataFile.originalname,
          mimetype: metadataFile.mimetype,
          size: metadataFile.size,
        },
      ],
    };
  }
}
