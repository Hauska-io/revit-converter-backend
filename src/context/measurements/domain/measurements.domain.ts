import { SensorsMeasurements } from './sensors-measurements.domain';

export interface MeasurementArgs {
  id: string;
  timestamp: Date;
  sensorId: string;
  projectId: string;
  source: string;
  sensorMeasurements: SensorsMeasurements[];
}

export class Measurement {
  id: string;
  timestamp: Date;
  sensorId: string;
  projectId: string;
  source: string;
  sensorMeasurements: SensorsMeasurements[];

  constructor({ id, timestamp, sensorId, projectId, source, sensorMeasurements }: MeasurementArgs) {
    this.id = id;
    this.timestamp = timestamp;
    this.sensorId = sensorId;
    this.projectId = projectId;
    this.source = source;
    this.sensorMeasurements = sensorMeasurements;
  }
}
