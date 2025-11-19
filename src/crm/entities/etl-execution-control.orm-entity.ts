import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EtlEntityType {
  CONTACT = 'CONTACT',
  COMPANY = 'COMPANY',
  DEAL = 'DEAL',
  CONTACT_ASSOCIATION = 'CONTACT_ASSOCIATION',
}

@Entity({ name: 'etl_execution_control' })
@Index('idx_etl_execution_control_entity_type', ['entityType'], {
  unique: true,
})
export class EtlExecutionControlOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'entity_type', type: 'varchar', length: 64 })
  entityType!: EtlEntityType;

  @Column({ name: 'last_executed_at', type: 'timestamptz', nullable: true })
  lastExecutedAt: Date | null = null;

  @Column({
    name: 'last_processed_modified_at',
    type: 'timestamptz',
    nullable: true,
  })
  lastProcessedModifiedAt: Date | null = null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
