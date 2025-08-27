import { Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IngestDataUseCase } from '@context/etl/application/provider-a/ingest-data.use-case';
import { TransformDataUseCase } from '@context/etl/application/provider-a/transform-data.use-case';
import { LoadDataUseCase } from '@context/etl/application/provider-a/load-data.use-case copy';

@ApiTags('Fake data provider Provider A')
@Controller('provider-a')
export class ProviderAController {
  private readonly logger = new Logger(ProviderAController.name);
  constructor(
    private readonly ingestData: IngestDataUseCase,
    private readonly transformData: TransformDataUseCase,
    private readonly loadData: LoadDataUseCase,
  ) {}

  @Post('/load')
  @HttpCode(200)
  loadProviderAData() {
    this.runEtlInBackground()
      .then(() => {
        this.logger.log('ETL process completed successfully');
      })
      .catch((error) => {
        this.logger.error('Error during ETL process:', error);
      });

    return {
      message: 'Data loaded started',
    };
  }

  private async runEtlInBackground(): Promise<void> {
    // const data = await this.ingestData.execute();
    // const fake = this.transformData.execute(data);
    // await this.loadData.execute(fake);
  }
}
