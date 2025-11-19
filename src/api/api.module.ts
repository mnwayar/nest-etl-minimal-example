import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactsController } from './contacts.controller';
import { CompaniesController } from './companies.controller';
import { DealsController } from './deals.controller';
import { ContactOrmEntity } from '../crm/entities/contact.orm-entity';
import { CompanyOrmEntity } from '../crm/entities/company.orm-entity';
import { DealOrmEntity } from '../crm/entities/deal.orm-entity';
import { ContactAssociationOrmEntity } from '../crm/entities/contact-association.orm-entity';
import { CrmModule } from '../crm/crm.module';

@Module({
  imports: [
    CrmModule,
    TypeOrmModule.forFeature([
      ContactOrmEntity,
      CompanyOrmEntity,
      DealOrmEntity,
      ContactAssociationOrmEntity,
    ]),
  ],
  controllers: [ContactsController, CompaniesController, DealsController],
})
export class ApiModule {}
