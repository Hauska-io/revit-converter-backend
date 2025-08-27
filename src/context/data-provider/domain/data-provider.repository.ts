import { DataProvider } from './data-provider.entity';

export abstract class DataProviderRepository {
  abstract getAllDataProviders(): Promise<DataProvider[] | null>;
}
