import { Module } from '@nestjs/common';
import { SimpleStorageServiceController } from './simple-storage-service.controller';
import { S3Service } from './simple-storage-service';

@Module({
  controllers: [SimpleStorageServiceController],
  providers: [S3Service],
})
export class SimpleStorageServiceModule {}
