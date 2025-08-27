import { SensorsMeasurementsEntity } from '@entities/sensors-measurements.entity';
import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';

@Entity('measurements', { schema: 'telemetry' })
export class MeasurementsEntity {
  @PrimaryColumn('uuid')
  id: string;

  @PrimaryColumn({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ type: 'uuid', name: 'sensor_id' })
  sensorId: string;

  @Column({ type: 'uuid', name: 'project_id' })
  projectId: string;

  @Column({ type: 'varchar' })
  source: string;

  @OneToMany(
    () => SensorsMeasurementsEntity,
    (sensorMeasurement) => sensorMeasurement.measurement,
    {
      cascade: true,
      eager: true,
    },
  )
  sensorsMeasurements: SensorsMeasurementsEntity[];
}
