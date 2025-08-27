import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('sensors_measurements', { schema: 'telemetry' })
export class SensorsMeasurementsEntity {
  @PrimaryColumn('uuid')
  id: string;

  @PrimaryColumn({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ type: 'uuid', name: 'sensor_measurement_id' })
  sensorMeasurementId: string;

  @Column({ type: 'varchar' })
  metric: string;

  @Column({ type: 'numeric', precision: 6, scale: 2 })
  value: number;

  @Column({ type: 'varchar', nullable: true })
  unit: string;

  @Column({ type: 'uuid', name: 'measurement_id', nullable: true })
  measurementId: string;

  @Column({ type: 'timestamptz', name: 'measurement_timestamp' })
  measurementTimestamp: Date;

  // 2) ManyToOne apuntando a esas columnas de FK
  @ManyToOne(() => MeasurementsEntity, (measurement) => measurement.sensorsMeasurements)
  @JoinColumn([
    { name: 'measurement_id', referencedColumnName: 'id' },
    { name: 'measurement_timestamp', referencedColumnName: 'timestamp' },
  ])
  measurement: MeasurementsEntity;
}
