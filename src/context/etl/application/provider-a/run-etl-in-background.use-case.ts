import { Inject, Injectable, Logger } from '@nestjs/common';
import { InCsvRepository } from '@context/etl/infrastructure/repository/provider-a/in-csv.repository';
import { EtlRepository } from '@context/etl/domain/etl/etl.repository';
import { EtlStatusService } from '@context/etl/etl-status.service';
import { EtlInMemoryCounterService } from '@context/etl/etl-inmemory-counter.service';

@Injectable()
export class RunEtlInBackgroundUseCase {
  private readonly logger = new Logger(RunEtlInBackgroundUseCase.name);

  constructor(
    @Inject(EtlRepository)
    private readonly etlRepository: InCsvRepository,
    private readonly etlStatusService: EtlStatusService,
    private readonly etlCounter: EtlInMemoryCounterService,
  ) {}

  run(projectId: string, sensorId: string, filePath: string): void {
    this.execute(projectId, sensorId, filePath)
      .then(async () => {
        const { allDone, failed } = this.etlCounter.succeed(projectId);
        if (allDone && !failed) {
          await this.etlStatusService.markCompleted(projectId);
        }
      })
      .catch(async (error) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        await this.etlStatusService.markFailed(projectId, error?.message ?? 'ETL error');
      });
  }

  private async execute(projectId: string, sensorId: string, filePath: string) {
    this.etlRepository.setContext(projectId, sensorId);
    const raw = await this.etlRepository.extract(filePath);
    const transformed = this.etlRepository.transform(raw);
    await this.etlRepository.load(transformed);
  }
}
