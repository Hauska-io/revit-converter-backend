import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataProviderRepository } from '../domain/data-provider.repository';
import { DataProviderEntity } from './persistence/data-providers.entity';
import { DataProvider } from '../domain/data-provider.entity';

@Injectable()
export class PostgresDataProviderRepository implements DataProviderRepository {
  constructor(
    @InjectRepository(DataProviderEntity)
    private readonly repository: Repository<DataProvider>,
  ) {}

  async getAllDataProviders(): Promise<DataProvider[] | null> {
    const dataProviders = await this.repository.find();
    return dataProviders.length > 0 ? dataProviders : null;
  }
}
