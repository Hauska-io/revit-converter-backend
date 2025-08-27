import { Module } from '@nestjs/common';
// import { FilesController } from './infrastructure/http/files.controller';
import { FileEntity } from './infrastructure/persistence/file.entity';
import { FileRepository } from './domain/file.repository';
import { PostgresFileRepository } from './infrastructure/repository/postgres-file.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FindProjectCidsUseCase } from './application/find-projects-cid.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([FileEntity])],
  // controllers: [FilesController],
  providers: [
    {
      provide: FileRepository,
      useClass: PostgresFileRepository,
    },
    FindProjectCidsUseCase,
  ],
  exports: [FileRepository, FindProjectCidsUseCase],
})
export class FilesModule {}
