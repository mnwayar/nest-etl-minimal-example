import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HubspotModule } from '../hubspot/hubspot.module';
import { CrmModule } from '../crm/crm.module';
import { EtlService } from './etl.service';
import { EtlController } from './etl.controller';
import { ContactOrmEntity } from '../crm/entities/contact.orm-entity';
import { CompanyOrmEntity } from '../crm/entities/company.orm-entity';
import { DealOrmEntity } from '../crm/entities/deal.orm-entity';
import { ContactAssociationOrmEntity } from '../crm/entities/contact-association.orm-entity';
import { EtlExecutionControlOrmEntity } from '../crm/entities/etl-execution-control.orm-entity';

@Module({
  imports: [
    CrmModule,
    HubspotModule,
    TypeOrmModule.forFeature([
      ContactOrmEntity,
      CompanyOrmEntity,
      DealOrmEntity,
      ContactAssociationOrmEntity,
      EtlExecutionControlOrmEntity,
    ]),
  ],
  controllers: [EtlController],
  providers: [EtlService],
  exports: [EtlService],
})
export class EtlModule {}
