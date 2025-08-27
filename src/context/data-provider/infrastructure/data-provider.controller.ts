import { Controller, HttpCode, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetAllDataProvidersUseCase } from '@context/data-provider/application/get-all-data-providers.use-case';
import { DataProvider } from '@context/data-provider/domain/data-provider.entity';

@ApiTags('Data Providers')
@Controller('data-providers')
export class DataProviderController {
  constructor(private readonly getAllDataProviders: GetAllDataProvidersUseCase) {}

  @Get('')
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all data providers' })
  getAllProjects(): Promise<DataProvider[] | null> {
    return this.getAllDataProviders.execute();
  }
}
