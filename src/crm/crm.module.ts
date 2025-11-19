import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactOrmEntity } from './entities/contact.orm-entity';
import { CompanyOrmEntity } from './entities/company.orm-entity';
import { DealOrmEntity } from './entities/deal.orm-entity';
import { ContactAssociationOrmEntity } from './entities/contact-association.orm-entity';
import { EtlExecutionControlOrmEntity } from './entities/etl-execution-control.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactOrmEntity,
      CompanyOrmEntity,
      DealOrmEntity,
      ContactAssociationOrmEntity,
      EtlExecutionControlOrmEntity,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class CrmModule {}
