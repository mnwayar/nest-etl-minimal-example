import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ContactOrmEntity } from './contact.orm-entity';
import { CompanyOrmEntity } from './company.orm-entity';
import { DealOrmEntity } from './deal.orm-entity';

@Entity({ name: 'crm_contact_associations' })
@Index(
  'idx_contact_association_uniqueness',
  ['contactSourceId', 'targetSourceId', 'targetType'],
  {
    unique: true,
  },
)
export class ContactAssociationOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'contact_source_id' })
  contactSourceId!: string;

  @Column({ name: 'target_source_id' })
  targetSourceId!: string;

  @Column({ name: 'target_type' })
  targetType!: string;

  @ManyToOne(() => ContactOrmEntity, (contact) => contact.associations, {
    onDelete: 'CASCADE',
  })
  contact!: ContactOrmEntity;

  @ManyToOne(() => CompanyOrmEntity, (company) => company.contactAssociations, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  company?: CompanyOrmEntity | null;

  @ManyToOne(() => DealOrmEntity, (deal) => deal.contactAssociations, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  deal?: DealOrmEntity | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
