import { CreateSensorDto } from '@context/sensor/application/dto/create-sensor.dto';
import { SensorQueryOptions } from '@context/sensor/domain/interfaces/sensor-query-options';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import { SensorData } from '../interfaces/sensor-data.interface';
//TODO: refactor to abstract class

export const POSTGRES_SENSOR_REPOSITORY = Symbol('PostgresSensorRepository');
export interface RealSensorRepository {
  getProjectData(projectId: string, options?: SensorQueryOptions): Promise<SensorData[]>;
  createSensor(sensor: CreateSensorDto): Promise<Sensor>;
  getSensorsById(ids: string[]): Promise<Sensor[]>;
  /**
   * Update the isIndoor status of a sensor.
   *
   * @param {string} sensorId
   * @param {boolean} isIndoor
   * @returns {Promise<void>}
   */
  setSensorLocation(sensorId: string, isIndoor: boolean): Promise<Sensor>;
  setSensorLocationName(sensorId: string, locationName: string): Promise<Sensor>;
}
