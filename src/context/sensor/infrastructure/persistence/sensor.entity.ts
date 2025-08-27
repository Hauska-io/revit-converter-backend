import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Project } from '@context/project/infrastructure/persistence/project.entity';
import { Location } from '@context/sensor/domain/interfaces/sensor.interface';
import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { AirSensorUnit } from '@context/sensor/domain/enum/sensor.enum';

@Entity('sensors', { schema: 'projects' })
export class SensorEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'jsonb', nullable: true })
  metaData: JsonBColumn;

  @Column({ type: 'uuid', nullable: true, name: 'sensor_parent_id' })
  sensorParentId: string;

  @Column({ type: 'varchar' })
  magnitude: string;

  @Column({ type: 'enum', enum: AirSensorUnit, name: 'units_measurements', array: true })
  unitsMeasurements: AirSensorUnit[];

  @Column({ type: 'jsonb' })
  location: Location;

  @Column({ type: 'uuid' })
  project_id: string;

  @ManyToOne(() => Project)
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column({ default: false, nullable: true })
  isIndoor: boolean;
}
