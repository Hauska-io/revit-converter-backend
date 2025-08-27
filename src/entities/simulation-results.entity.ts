import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('simulation_results', { schema: 'projects' })
export class SimulationResultEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', name: 'unique_id', nullable: true })
  uniqueId: string;

  @Column({ type: 'varchar', name: 'model_id', nullable: true })
  modelId: string;

  @Column({ type: 'varchar', name: 'element_id' })
  elementId: string;

  @Column({ type: 'varchar', name: 'theta_i' })
  thetaI: string;

  @Column({ type: 'varchar', name: 'phi_i' })
  phiI: string;

  @Column({ type: 'varchar', name: 'theta_e' })
  thetaE: string;

  @Column({ type: 'varchar', name: 'p_sat_i' })
  pSatI: string;

  @Column({ type: 'varchar', name: 'p_i' })
  pI: string;

  @Column({ type: 'varchar', name: 'p_sat_si' })
  pSatSi: string;

  @Column({ type: 'varchar', name: 'theta_si_min' })
  thetaSiMin: string;

  @Column({ type: 'varchar', name: 'sum_R_layers' })
  sumRLayers: string;

  @Column({ type: 'varchar', name: 'R_se' })
  rSe: string;

  @Column({ type: 'varchar', name: 'R_si' })
  rSi: string;

  @Column({ type: 'varchar', name: 'U_value' })
  uValue: string;

  @Column({ type: 'uuid', name: 'project_id' })
  projectId: string;

  @Column({ type: 'varchar', name: 'simulation_type', nullable: true })
  simulationType?: string;

  @Column({ type: 'timestamptz', name: 'start_date', nullable: true })
  startDate?: Date;

  @Column({ type: 'timestamptz', name: 'end_date', nullable: true })
  endDate?: Date;

  @Column({ type: 'float', name: 'phi_si_cr', nullable: true })
  phiSiCr?: number;

  @Column({ type: 'float', name: 'rse_input', nullable: true })
  rSeInput?: number;

  @Column({ type: 'float', name: 'rsi_input', nullable: true })
  rSiInput?: number;

  @Column({ type: 'varchar', name: 'classification', nullable: true })
  classification?: string;

  @Column({ type: 'varchar', name: 'margin', nullable: true })
  safetyMargin?: string;

  @Column({ type: 'varchar', name: 'f_Rsi', nullable: true })
  temperatureFactor?: string;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
