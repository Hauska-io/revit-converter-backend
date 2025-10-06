import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('thermal_comfort_results', { schema: 'projects' })
export class ThermalComfortResultEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'sensor_id' })
  sensorId: string;

  @Column({ type: 'varchar', name: 'space_name' })
  spaceName: string;

  @Column({ type: 'uuid', name: 'project_id' })
  projectId: string;

  @Column({ type: 'varchar', name: 'simulation_type', nullable: true })
  simulationType?: string;

  @Column({ type: 'uuid', name: 'run_id' })
  runId: string;

  @Column({ type: 'timestamptz', name: 'period_start' })
  periodStart: Date;

  @Column({ type: 'timestamptz', name: 'period_end' })
  periodEnd: Date;

  @Column({ type: 'float', name: 'air_speed_ms' })
  airSpeedMs: number;

  @Column({ type: 'float', name: 'clo' })
  clo: number;

  @Column({ type: 'float', name: 'met' })
  met: number;

  @Column({ type: 'float', name: 'mean_pmv' })
  meanPmv: number;

  @Column({ type: 'float', name: 'acceptable_percentage' })
  acceptablePercentage: number;

  @Column({ type: 'int', name: 'top_driver' })
  topDriver: number;

  @Column({ type: 'int', name: 'sample_count' })
  sampleCount: number;

  @Column({ type: 'int', name: 'neutral_rh_samples', default: 0 })
  neutralRhSamples: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
