export class SensorsMeasurements {
  id: string;
  timestamp: Date;
  sensorMeasurementId: string;
  metric: string;
  value: number;
  unit: string | null;

  constructor(
    id: string,
    timestamp: Date,
    sensorMeasurementId: string,
    metric: string,
    value: number,
    unit?: string,
  ) {
    this.id = id;
    this.timestamp = timestamp;
    this.sensorMeasurementId = sensorMeasurementId;
    this.metric = metric;
    this.value = value;
    this.unit = unit || null;
  }
}
