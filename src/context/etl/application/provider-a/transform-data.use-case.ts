import { Inject, Injectable } from '@nestjs/common';
import { EtlRepository } from '@context/etl/domain/etl/etl.repository';
import { ProviderAEnvironmentalData } from '@context/etl/domain/provider-a/provider-a.domain';
import { Measurement } from '@context/measurements/domain/measurements.domain';

@Injectable()
export class TransformDataUseCase {
  constructor(
    @Inject(EtlRepository)
    private repository: EtlRepository<ProviderAEnvironmentalData, Measurement>,
  ) {}

  execute(data: ProviderAEnvironmentalData[]): Measurement[] {
    return this.repository.transform(data);
  }
}
