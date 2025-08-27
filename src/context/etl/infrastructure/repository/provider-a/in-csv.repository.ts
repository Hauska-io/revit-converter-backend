import { Injectable, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ProviderAEnvironmentalData } from '@context/etl/domain/provider-a/provider-a.domain';
import { EtlRepository } from '@context/etl/domain/etl/etl.repository';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { SensorsMeasurementsEntity } from '@entities/sensors-measurements.entity';
import * as fs from 'fs';
import * as csvParser from 'csv-parser';

@Injectable()
export class InCsvRepository
  implements EtlRepository<ProviderAEnvironmentalData, MeasurementsEntity>
{
  private readonly logger = new Logger(InCsvRepository.name);
  private projectId: string;
  private sensorId: string;

  constructor(
    @InjectRepository(MeasurementsEntity)
    private readonly measurementsRepo: Repository<MeasurementsEntity>,
    @InjectRepository(SensorsMeasurementsEntity)
    private readonly sensorsMeasurementsRepo: Repository<SensorsMeasurementsEntity>,
  ) {}

  setContext(projectId: string, sensorId: string) {
    this.projectId = projectId;
    this.sensorId = sensorId;
  }

  extract(filePath: string): Promise<ProviderAEnvironmentalData[]> {
    return new Promise((resolve, reject) => {
      const results: ProviderAEnvironmentalData[] = [];

      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', (row) => {
          if (!row['Time'] || Object.values(row).every((val) => val === '')) return;

          try {
            const data = new ProviderAEnvironmentalData(
              row['Time'],
              parseFloat(row['Temp']),
              parseFloat(row['Humid']),
              parseFloat(row['Pressure']),
              row['SensorId'],
            );
            results.push(data);
          } catch (error) {
            this.logger.error('Error parsing row:', row, error);
          }
        })
        .on('end', () => resolve(results))
        .on('error', (error) => reject(new Error(`Stream error: ${error}`)));
    });
  }

  transform(data: ProviderAEnvironmentalData[]): MeasurementsEntity[] {
    return data.map((item) => {
      const measurement = new MeasurementsEntity();
      measurement.id = uuidv4();
      measurement.sensorId = this.sensorId;
      measurement.projectId = this.projectId;
      measurement.timestamp = new Date(item.time);
      measurement.source = 'provider-a';

      const sensorsMeasurements: SensorsMeasurementsEntity[] = [
        ['temperature', item.temp, 'C'],
        ['humidity', item.humid, '%'],
        ['pressure', item.pressure, 'hPa'],
      ].map(([metric, value, unit]) => {
        const s = new SensorsMeasurementsEntity();
        s.id = uuidv4();
        s.sensorMeasurementId = uuidv4();
        s.metric = metric as string;
        s.value = value as number;
        s.unit = unit as string;
        s.timestamp = measurement.timestamp;
        s.measurement = measurement;
        s.measurementId = measurement.id;
        s.measurementTimestamp = measurement.timestamp;
        return s;
      });

      measurement.sensorsMeasurements = sensorsMeasurements;
      return measurement;
    });
  }

  async load(data: MeasurementsEntity[]): Promise<void> {
    const batchSize = 50;

    try {
      for (let i = 0; i < data.length; i += batchSize) {
        const batch = data.slice(i, i + batchSize);
        await this.measurementsRepo.save(batch);
        await this.sensorsMeasurementsRepo.save(batch.flatMap((m) => m.sensorsMeasurements));
        this.logger.log(`✅ Batch inserted: ${batch.length} measurements`);
      }

      this.logger.log(`✅ All data inserted. Total: ${data.length} measurements`);
    } catch (error) {
      this.logger.error('❌ Error inserting in batches:', error);
    }
  }
}
