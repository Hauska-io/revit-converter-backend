import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataProviderController } from '@context/data-provider/infrastructure/data-provider.controller';
import { GetAllDataProvidersUseCase } from './application/get-all-data-providers.use-case';
import { DataProviderEntity } from '@context/data-provider/infrastructure/persistence/data-providers.entity';
import { DataProviderRepository } from './domain/data-provider.repository';
import { PostgresDataProviderRepository } from './infrastructure/postgres-data-provider.repository';

@Module({
  imports: [TypeOrmModule.forFeature([DataProviderEntity])],
  controllers: [DataProviderController],
  providers: [
    GetAllDataProvidersUseCase,
    {
      provide: DataProviderRepository,
      useClass: PostgresDataProviderRepository,
    },
  ],
})
export class DataProviderModule {}
