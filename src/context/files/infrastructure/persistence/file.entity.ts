import { FileType } from '@context/files/domain/file.domain';
import { Project } from '@context/project/infrastructure/persistence/project.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ name: 'files', schema: 'projects' })
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'original_name' })
  originalName: string;

  @Column({ type: 'varchar' })
  extension: string;

  @Column({ type: 'enum', enum: FileType, name: 'type', nullable: true })
  type: FileType;

  @Column()
  cid: string;

  @ManyToOne(() => Project, (project) => project.files, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column({ type: 'text', name: 'raw_response' })
  rawResponse: string;

  @Column({ type: 'text', name: 'ipfs_raw_response', nullable: true })
  ipfsRawResponse: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
