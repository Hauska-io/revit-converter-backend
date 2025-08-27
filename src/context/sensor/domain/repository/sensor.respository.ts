import { IotData } from '@context/sensor/domain/entities/iot-data.entity';
import { SensorQueryOptions } from '@context/sensor/domain/interfaces/sensor-query-options';

export const SENSOR_REPOSITORY = Symbol('SensorRepository');
export interface SensorRepository {
  getProjectData(projectId: string, options?: SensorQueryOptions): IotData[];
}
