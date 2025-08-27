import { Module } from '@nestjs/common';
import { MaterialController } from './infrastructure/http/material.controller';
import { PatchMaterialUseCase } from './application/patch-material.use-case';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MaterialEntity } from './infrastructure/persistence/material.entity';
import { MATERIAL_REPOSITORY } from './domain/material.repository';
import { PostgresMaterialRepository } from './infrastructure/repository/postgres-material.repository';

@Module({
  imports: [TypeOrmModule.forFeature([MaterialEntity])],
  controllers: [MaterialController],
  providers: [
    PatchMaterialUseCase,
    {
      provide: MATERIAL_REPOSITORY,
      useClass: PostgresMaterialRepository,
    },
  ],
})
export class MaterialModule {}
