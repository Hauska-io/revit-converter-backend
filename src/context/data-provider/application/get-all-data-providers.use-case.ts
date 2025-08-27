import { Injectable } from '@nestjs/common';
import { DataProviderRepository } from '@context/data-provider/domain/data-provider.repository';
import { DataProvider } from '@context/data-provider/domain/data-provider.entity';

@Injectable()
export class GetAllDataProvidersUseCase {
  constructor(private repository: DataProviderRepository) {}

  execute(): Promise<DataProvider[] | null> {
    return this.repository.getAllDataProviders();
  }
}
