import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ContactAssociationOrmEntity } from './contact-association.orm-entity';
import { SourceStatus } from './source-status.enum';

@Entity({ name: 'crm_contacts' })
@Index('idx_crm_contacts_source_id', ['sourceId'], { unique: true })
export class ContactOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'source_id', unique: true })
  sourceId!: string;

  @Column({ type: 'varchar', nullable: true })
  email: string | null = null;

  @Column({ type: 'varchar', nullable: true })
  firstname: string | null = null;

  @Column({ type: 'varchar', nullable: true })
  lastname: string | null = null;

  @Column({ type: 'varchar', name: 'lifecycle_stage', nullable: true })
  lifecycleStage: string | null = null;

  @Column({ type: 'varchar', name: 'source_url', nullable: true })
  sourceUrl: string | null = null;

  @Column({
    name: 'source_status',
    type: 'enum',
    enum: SourceStatus,
    default: SourceStatus.ACTIVE,
  })
  sourceStatus!: SourceStatus;

  @Column({ name: 'source_created_at', type: 'timestamptz', nullable: true })
  sourceCreatedAt: Date | null = null;

  @Column({ name: 'source_updated_at', type: 'timestamptz', nullable: true })
  sourceUpdatedAt: Date | null = null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(
    () => ContactAssociationOrmEntity,
    (association) => association.contact,
  )
  associations!: ContactAssociationOrmEntity[];
}
