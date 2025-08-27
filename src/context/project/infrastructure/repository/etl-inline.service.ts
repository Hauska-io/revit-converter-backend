import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as csvParser from 'csv-parser';
import { v4 as uuidv4 } from 'uuid';

import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { SensorsMeasurementsEntity } from '@entities/sensors-measurements.entity';

class ProviderAEnvironmentalData {
  constructor(
    public time: string,
    public temp: number,
    public humid: number,
    public pressure: number,
    public sensorId?: string,
  ) {}
}

@Injectable()
export class EtlInlineService {
  private readonly logger = new Logger(EtlInlineService.name);

  constructor(
    @InjectRepository(MeasurementsEntity)
    private readonly measurementsRepo: Repository<MeasurementsEntity>,
    @InjectRepository(SensorsMeasurementsEntity)
    private readonly sensorsMeasurementsRepo: Repository<SensorsMeasurementsEntity>,
  ) {}

  async processFile(projectId: string, sensorId: string, filePath: string): Promise<void> {
    const raw = await this.extract(filePath);

    const ready = this.transform(raw, projectId, sensorId);

    await this.load(ready);
  }

  private extract(filePath: string): Promise<ProviderAEnvironmentalData[]> {
    return new Promise((resolve, reject) => {
      const results: ProviderAEnvironmentalData[] = [];

      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', (row) => {
          if (!row['Time'] || Object.values(row).every((val) => val === '')) return;

          try {
            const d = new ProviderAEnvironmentalData(
              row['Time'],
              parseFloat(row['Temp']),
              parseFloat(row['Humid']),
              parseFloat(row['Pressure']),
              row['SensorId'],
            );
            results.push(d);
          } catch (error) {
            this.logger.error('Error parsing row:', row, error);
          }
        })
        .on('end', () => resolve(results))
        .on('error', (error) => reject(new Error(`Stream error: ${error}`)));
    });
  }

  private transform(
    data: ProviderAEnvironmentalData[],
    projectId: string,
    sensorId: string,
  ): MeasurementsEntity[] {
    return data.map((item) => {
      const measurement = new MeasurementsEntity();
      measurement.id = uuidv4();
      measurement.sensorId = sensorId;
      measurement.projectId = projectId;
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

  private async load(data: MeasurementsEntity[]): Promise<void> {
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
      throw error;
    }
  }
}
