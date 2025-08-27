import { Module } from '@nestjs/common';
import { MeasurementsEntity } from './infrastructure/persistence/measurements.entity';

@Module({
  exports: [MeasurementsEntity],
})
export class MeasurementsModule {}
