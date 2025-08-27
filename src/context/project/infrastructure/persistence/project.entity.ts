import { DataProviderEntity } from '@context/data-provider/infrastructure/persistence/data-providers.entity';
import { FileEntity } from '@context/files/infrastructure/persistence/file.entity';
import { SensorEntity } from '@context/sensor/infrastructure/persistence/sensor.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';

@Entity({ name: 'projects', schema: 'projects' })
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'parent_id', nullable: true })
  parentId: string;

  @Column()
  name: string;

  @Column()
  address: string;

  @Column({ default: false, nullable: true })
  simulation: boolean;

  @ManyToOne(() => DataProviderEntity)
  @JoinColumn({ name: 'data_provider_id' })
  dataProvider: DataProviderEntity;

  @OneToMany(() => SensorEntity, (sensor) => sensor.project)
  sensors: SensorEntity[];

  @OneToMany(() => FileEntity, (file) => file.project)
  files: FileEntity[];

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
