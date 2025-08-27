import { Inject, Injectable } from '@nestjs/common';
import { SensorQueryOptions } from '@context/sensor/domain/interfaces/sensor-query-options';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';
import { SensorData } from '@context/sensor/domain/interfaces/sensor-data.interface';

@Injectable()
export class GetProjectDataUseCase {
  constructor(
    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private iotDataRepository: RealSensorRepository,
  ) {}

  execute(projectId: string, options?: SensorQueryOptions): Promise<SensorData[]> {
    return this.iotDataRepository.getProjectData(projectId, options);
  }
}
