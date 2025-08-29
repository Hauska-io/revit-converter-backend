import { IotData } from '@context/sensor/domain/entities/iot-data.entity';
import { RealSensorRepository } from '@context/sensor/domain/repository/real-sensor.repository';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { SensorQueryOptions } from '@context/sensor/domain/interfaces/sensor-query-options';
import { CreateSensorDto } from '@context/sensor/application/dto/create-sensor.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SensorEntity } from '@context/sensor/infrastructure/persistence/sensor.entity';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { SensorData } from '@context/sensor/domain/interfaces/sensor-data.interface';
import { AirSensorUnit } from '@context/sensor/domain/enum/sensor.enum';

@Injectable()
export class PostgresSensorRepository implements RealSensorRepository {
  private iotData: IotData[];

  constructor(
    @InjectRepository(SensorEntity)
    private readonly sensorRepository: Repository<SensorEntity>,
    @InjectRepository(MeasurementsEntity)
    private readonly measurementsRepository: Repository<MeasurementsEntity>,
  ) {
    const jsonPath = path.join(
      process.cwd(),
      'src',
      'context',
      'sensor',
      'infrastructure',
      'repository',
      'dummy_iot_data.json',
    );
    const rawData = fs.readFileSync(jsonPath, 'utf-8');
    this.iotData = JSON.parse(rawData) as IotData[];
  }

  async getSensorsById(ids: string[]): Promise<Sensor[]> {
    const sensors = await this.sensorRepository.findBy({ id: In(ids) });

    const foundIds = sensors.map((sensor) => sensor.id);
    const notFoundIds = ids.filter((id) => !foundIds.includes(id));

    if (notFoundIds.length > 0) {
      throw new NotFoundException(
        `No sensors found for the following IDs: ${notFoundIds.join(', ')}`,
      );
    }

    return sensors.map((sensor) => {
      return new Sensor(
        sensor.id,
        JSON.stringify(sensor.metaData),
        sensor.project_id,
        sensor.magnitude,
        sensor.location,
        sensor.unitsMeasurements,
        sensor.isIndoor,
      );
    });
  }

  async getProjectData(projectId: string, options?: SensorQueryOptions): Promise<SensorData[]> {
    const qb = this.measurementsRepository
      .createQueryBuilder('measurement')
      .leftJoinAndSelect('measurement.sensorsMeasurements', 'sensorsMeasurements')
      .where('measurement.projectId = :projectId', { projectId });

    if (options?.deviceId) {
      qb.andWhere('measurement.sensorId = :deviceId', {
        deviceId: options.deviceId,
      });
    }

    if (options?.from) {
      if (!options.to) {
        throw new BadRequestException(`"to" is required when "from" is provided.`);
      }
      const fromDate = new Date(options.from);
      const toDate = new Date(options.to);
      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new BadRequestException(`Invalid date format in "from" or "to".`);
      }
      if (fromDate >= toDate) {
        throw new BadRequestException(`"from" must be earlier than "to".`);
      }
      qb.andWhere('measurement.timestamp BETWEEN :from AND :to', {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
      });
    }

    const measurements = await qb.getMany();

    return measurements.map((m) => {
      const byMetric: Record<string, { value: number; unit: string }> = {};
      for (const sm of m.sensorsMeasurements) {
        const numericVal = typeof sm.value === 'string' ? parseFloat(sm.value) : sm.value;
        byMetric[sm.metric] = {
          value: numericVal,
          unit: sm.unit,
        };
      }

      // 2) Verificar que existan las tres métricas antes de acceder a sus propiedades
      const tempMetric = byMetric['temperature'];
      const humidMetric = byMetric['humidity'];
      const co2Metric = byMetric['pressure'];

      if (!tempMetric || !humidMetric || !co2Metric) {
        // Aquí lanzamos excepción indicando cuáles faltan
        const faltantes: string[] = [];
        if (!tempMetric) faltantes.push('temperature');
        if (!humidMetric) faltantes.push('humidity');
        if (!co2Metric) faltantes.push('hPa');

        throw new BadRequestException(
          `Faltan datos de las siguientes métricas para timestamp ${m.timestamp.toISOString()}: ${faltantes.join(
            ', ',
          )}`,
        );
      }

      // 3) Construir el objeto measurementsObj con seguridad
      const measurementsObj: SensorData['measurements'] = {
        temperature: {
          value: tempMetric.value,
          unit: AirSensorUnit.Temperature,
        },
        humidity: {
          value: humidMetric.value,
          unit: AirSensorUnit.Humidity,
        },
        pressure: {
          value: co2Metric.value,
          unit: AirSensorUnit.Pressure,
        },
      };

      return {
        deviceId: m.sensorId,
        projectId: m.projectId,
        timestamp: m.timestamp,
        measurements: measurementsObj,
        metadata: {
          source: m.source,
        },
      };
    });
  }

  async createSensor(sensor: CreateSensorDto): Promise<Sensor> {
    const sensorEntity = this.sensorRepository.create({
      magnitude: sensor.magnitude,
      project_id: sensor.projectId,
      location: sensor.location,
      metaData: sensor.metaData,
      unitsMeasurements: sensor.unitsMeasurements,
    });

    const savedSensor = await this.sensorRepository.save(sensorEntity);

    return new Sensor(
      savedSensor.id,
      JSON.stringify(savedSensor.metaData),
      savedSensor.project_id,
      savedSensor.magnitude,
      savedSensor.location,
      savedSensor.unitsMeasurements,
      savedSensor.isIndoor,
    );
  }

  async setSensorLocation(sensorId: string, isIndoor: boolean): Promise<Sensor> {
    const sensorEntity = await this.sensorRepository.findOneBy({ id: sensorId });

    if (!sensorEntity) {
      throw new NotFoundException(`Sensor with ID ${sensorId} not found.`);
    }

    const sensor = new Sensor(
      sensorEntity.id,
      JSON.stringify(sensorEntity.metaData),
      sensorEntity.project_id,
      sensorEntity.magnitude,
      sensorEntity.location,
      sensorEntity.unitsMeasurements,
      sensorEntity.isIndoor,
    );

    sensor.setIsIndoor(isIndoor);

    sensorEntity.isIndoor = sensor.isIndoor;
    await this.sensorRepository.save(sensorEntity);

    return sensor;
  }

  async setSensorLocationName(sensorId: string, name: string): Promise<Sensor> {
    const sensorEntity = await this.sensorRepository.findOneBy({ id: sensorId });

    if (!sensorEntity) {
      throw new NotFoundException(`Sensor with ID ${sensorId} not found.`);
    }

    const sensor = new Sensor(
      sensorEntity.id,
      JSON.stringify(sensorEntity.metaData),
      sensorEntity.project_id,
      sensorEntity.magnitude,
      sensorEntity.location,
      sensorEntity.unitsMeasurements,
      sensorEntity.isIndoor,
    );

    sensor.setLocationName(name);

    sensorEntity.location = sensor.location;
    await this.sensorRepository.save(sensorEntity);

    return sensor;
  }
}
