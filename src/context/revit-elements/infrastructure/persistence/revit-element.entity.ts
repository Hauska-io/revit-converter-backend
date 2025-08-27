import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { Category } from '@context/revit-elements/domain/entities/category.enum';
import { SensorEntity } from '@context/sensor/infrastructure/persistence/sensor.entity';
import { MaterialEntity } from '@context/material/infrastructure/persistence/material.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, JoinTable } from 'typeorm';

@Entity({ name: 'revit_elements', schema: 'projects' })
export class RevitElementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: JsonBColumn;

  @Column({ type: 'enum', enum: Category })
  category: Category;

  @Column({ type: 'text', name: 'unique_id' })
  uniqueId: string;

  @Column({ type: 'uuid', name: 'model_id' })
  modelId: string;

  @ManyToMany(() => SensorEntity)
  @JoinTable()
  sensors: SensorEntity[];

  @ManyToMany(() => MaterialEntity, { cascade: true })
  @JoinTable()
  materials: MaterialEntity[];

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
