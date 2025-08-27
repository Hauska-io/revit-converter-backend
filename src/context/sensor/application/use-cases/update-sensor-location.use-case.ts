import { Inject, Injectable } from '@nestjs/common';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';

@Injectable()
export class UpdateSensorLocationUseCase {
  constructor(
    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private repository: RealSensorRepository,
  ) {}

  async execute(sensorId: string, isIndoor: boolean): Promise<Sensor> {
    return await this.repository.setSensorLocation(sensorId, isIndoor);
  }
}
