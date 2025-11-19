/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { HubspotService } from '../hubspot/hubspot.service';
import { ContactOrmEntity } from '../crm/entities/contact.orm-entity';
import { CompanyOrmEntity } from '../crm/entities/company.orm-entity';
import { DealOrmEntity } from '../crm/entities/deal.orm-entity';
import { ContactAssociationOrmEntity } from '../crm/entities/contact-association.orm-entity';
import {
  EtlEntityType,
  EtlExecutionControlOrmEntity,
} from '../crm/entities/etl-execution-control.orm-entity';
import {
  HubspotAssociationDto,
  HubspotObjectDto,
} from '../hubspot/dto/hubspot-object.dto';
import { SourceStatus } from '../crm/entities/source-status.enum';

export interface SyncStats {
  processed: number;
  inserted: number;
  updated: number;
}

@Injectable()
export class EtlService {
  private readonly logger = new Logger(EtlService.name);

  constructor(
    @InjectRepository(ContactOrmEntity)
    private readonly contactRepository: Repository<ContactOrmEntity>,
    @InjectRepository(CompanyOrmEntity)
    private readonly companyRepository: Repository<CompanyOrmEntity>,
    @InjectRepository(DealOrmEntity)
    private readonly dealRepository: Repository<DealOrmEntity>,
    @InjectRepository(ContactAssociationOrmEntity)
    private readonly contactAssociationRepository: Repository<ContactAssociationOrmEntity>,
    @InjectRepository(EtlExecutionControlOrmEntity)
    private readonly executionControlRepository: Repository<EtlExecutionControlOrmEntity>,
    private readonly hubspotService: HubspotService,
  ) {}

  async runAll() {
    const contacts = await this.syncContacts();
    const companies = await this.syncCompanies();
    const deals = await this.syncDeals();
    const associations = await this.syncContactAssociations();

    return { contacts, companies, deals, associations };
  }

  async syncContacts(): Promise<SyncStats> {
    const control = await this.getExecutionControl(EtlEntityType.CONTACT);
    const lastProcessed = control?.lastProcessedModifiedAt ?? undefined;
    const records = await this.hubspotService.fetchContactsSince(lastProcessed);

    let inserted = 0;
    let updated = 0;
    let latest = control?.lastProcessedModifiedAt ?? null;

    for (const record of records) {
      const payload = this.mapContact(record);
      const result = await this.upsertContact(payload);
      if (result === 'inserted') {
        inserted += 1;
      } else {
        updated += 1;
      }

      latest = this.getLatestDate(
        latest,
        payload.sourceUpdatedAt ?? payload.sourceCreatedAt ?? null,
      );
    }

    await this.updateExecutionControl(EtlEntityType.CONTACT, latest);

    return { processed: records.length, inserted, updated };
  }

  async syncCompanies(): Promise<SyncStats> {
    const control = await this.getExecutionControl(EtlEntityType.COMPANY);
    const lastProcessed = control?.lastProcessedModifiedAt ?? undefined;
    const records =
      await this.hubspotService.fetchCompaniesSince(lastProcessed);

    let inserted = 0;
    let updated = 0;
    let latest = control?.lastProcessedModifiedAt ?? null;

    for (const record of records) {
      const payload = this.mapCompany(record);
      const result = await this.upsertCompany(payload);
      if (result === 'inserted') {
        inserted += 1;
      } else {
        updated += 1;
      }

      latest = this.getLatestDate(
        latest,
        payload.sourceUpdatedAt ?? payload.sourceCreatedAt ?? null,
      );
    }

    await this.updateExecutionControl(EtlEntityType.COMPANY, latest);

    return { processed: records.length, inserted, updated };
  }

  async syncDeals(): Promise<SyncStats> {
    const control = await this.getExecutionControl(EtlEntityType.DEAL);
    const lastProcessed = control?.lastProcessedModifiedAt ?? undefined;
    const records = await this.hubspotService.fetchDealsSince(lastProcessed);

    let inserted = 0;
    let updated = 0;
    let latest = control?.lastProcessedModifiedAt ?? null;

    for (const record of records) {
      const payload = this.mapDeal(record);
      const result = await this.upsertDeal(payload);
      if (result === 'inserted') {
        inserted += 1;
      } else {
        updated += 1;
      }

      latest = this.getLatestDate(
        latest,
        payload.sourceUpdatedAt ?? payload.sourceCreatedAt ?? null,
      );
    }

    await this.updateExecutionControl(EtlEntityType.DEAL, latest);

    return { processed: records.length, inserted, updated };
  }

  async syncContactAssociations(
    contactSourceIds?: string[],
  ): Promise<SyncStats> {
    const contacts = contactSourceIds?.length
      ? await this.contactRepository.find({
          where: {
            sourceId: In(contactSourceIds),
          },
        })
      : await this.contactRepository.find();

    let processed = 0;
    let inserted = 0;
    let updated = 0;

    for (const contact of contacts) {
      const { companies, deals } =
        await this.hubspotService.fetchContactAssociationsForContact(
          contact.sourceId,
        );

      for (const companySourceId of companies) {
        const result = await this.upsertAssociation(
          {
            contactSourceId: contact.sourceId,
            targetSourceId: companySourceId,
            targetType: 'COMPANY',
          },
          contact,
        );

        if (!result) {
          continue;
        }

        processed += 1;
        result === 'inserted' ? (inserted += 1) : (updated += 1);
      }

      for (const dealSourceId of deals) {
        const result = await this.upsertAssociation(
          {
            contactSourceId: contact.sourceId,
            targetSourceId: dealSourceId,
            targetType: 'DEAL',
          },
          contact,
        );

        if (!result) {
          continue;
        }

        processed += 1;
        result === 'inserted' ? (inserted += 1) : (updated += 1);
      }
    }

    await this.updateExecutionControl(
      EtlEntityType.CONTACT_ASSOCIATION,
      new Date(),
    );

    return { processed, inserted, updated };
  }

  private async upsertContact(
    payload: Partial<ContactOrmEntity> & { sourceId: string },
  ) {
    let entity = await this.contactRepository.findOne({
      where: { sourceId: payload.sourceId },
    });

    if (!entity) {
      entity = this.contactRepository.create(payload);
      await this.contactRepository.save(entity);
      return 'inserted';
    }

    this.contactRepository.merge(entity, payload);
    await this.contactRepository.save(entity);
    return 'updated';
  }

  private async upsertCompany(
    payload: Partial<CompanyOrmEntity> & { sourceId: string },
  ) {
    let entity = await this.companyRepository.findOne({
      where: { sourceId: payload.sourceId },
    });

    if (!entity) {
      entity = this.companyRepository.create(payload);
      await this.companyRepository.save(entity);
      return 'inserted';
    }

    this.companyRepository.merge(entity, payload);
    await this.companyRepository.save(entity);
    return 'updated';
  }

  private async upsertDeal(
    payload: Partial<DealOrmEntity> & { sourceId: string },
  ) {
    let entity = await this.dealRepository.findOne({
      where: { sourceId: payload.sourceId },
    });

    if (!entity) {
      entity = this.dealRepository.create(payload);
      await this.dealRepository.save(entity);
      return 'inserted';
    }

    this.dealRepository.merge(entity, payload);
    await this.dealRepository.save(entity);
    return 'updated';
  }

  private async upsertAssociation(
    dto: HubspotAssociationDto,
    existingContact?: ContactOrmEntity,
  ) {
    const contact =
      existingContact ??
      (await this.contactRepository.findOne({
        where: { sourceId: dto.contactSourceId },
      }));

    if (!contact) {
      this.logger.warn(
        `Skipping association, contact ${dto.contactSourceId} not found`,
      );
      return null;
    }

    let company: CompanyOrmEntity | null = null;
    let deal: DealOrmEntity | null = null;

    if (dto.targetType === 'COMPANY') {
      company = await this.companyRepository.findOne({
        where: { sourceId: dto.targetSourceId },
      });

      if (!company) {
        this.logger.warn(
          `Skipping association, company ${dto.targetSourceId} not found`,
        );
        return null;
      }
    }

    if (dto.targetType === 'DEAL') {
      deal = await this.dealRepository.findOne({
        where: { sourceId: dto.targetSourceId },
      });

      if (!deal) {
        this.logger.warn(
          `Skipping association, deal ${dto.targetSourceId} not found`,
        );
        return null;
      }
    }

    let entity = await this.contactAssociationRepository.findOne({
      where: {
        contactSourceId: dto.contactSourceId,
        targetSourceId: dto.targetSourceId,
        targetType: dto.targetType,
      },
      relations: ['contact', 'company', 'deal'],
    });

    if (!entity) {
      entity = this.contactAssociationRepository.create({
        contactSourceId: dto.contactSourceId,
        targetSourceId: dto.targetSourceId,
        targetType: dto.targetType,
        contact,
        company: company ?? null,
        deal: deal ?? null,
      });
      await this.contactAssociationRepository.save(entity);
      return 'inserted';
    }

    entity.contact = contact;
    entity.company = company ?? null;
    entity.deal = deal ?? null;
    await this.contactAssociationRepository.save(entity);
    return 'updated';
  }

  private mapContact(record: HubspotObjectDto): Partial<ContactOrmEntity> & {
    sourceId: string;
  } {
    const properties = record.properties ?? {};

    return {
      sourceId: record.id,
      email: properties.email ?? null,
      firstname: properties.firstname ?? null,
      lastname: properties.lastname ?? null,
      lifecycleStage: properties.lifecyclestage ?? null,
      sourceUrl: this.resolveSourceUrl(
        'contacts',
        properties.hs_object_id ?? record.id,
      ),
      sourceStatus: record.archived
        ? SourceStatus.ARCHIVED
        : SourceStatus.ACTIVE,
      sourceCreatedAt: this.toDate(properties.createdate ?? record.createdAt),
      sourceUpdatedAt: this.toDate(
        properties.hs_lastmodifieddate ??
          record.updatedAt ??
          properties.lastmodifieddate,
      ),
    };
  }

  private mapCompany(record: HubspotObjectDto): Partial<CompanyOrmEntity> & {
    sourceId: string;
  } {
    const properties = record.properties ?? {};

    return {
      sourceId: record.id,
      name: properties.name ?? `Company ${record.id}`,
      domain: properties.domain ?? null,
      sourceUrl: this.resolveSourceUrl(
        'companies',
        properties.hs_object_id ?? record.id,
      ),
      sourceStatus: record.archived
        ? SourceStatus.ARCHIVED
        : SourceStatus.ACTIVE,
      sourceCreatedAt: this.toDate(properties.createdate ?? record.createdAt),
      sourceUpdatedAt: this.toDate(
        properties.hs_lastmodifieddate ??
          record.updatedAt ??
          properties.lastmodifieddate,
      ),
    };
  }

  private mapDeal(record: HubspotObjectDto): Partial<DealOrmEntity> & {
    sourceId: string;
  } {
    const properties = record.properties ?? {};

    return {
      sourceId: record.id,
      title: properties.dealname ?? `Deal ${record.id}`,
      amount: this.toNumber(properties.amount),
      pipeline: properties.pipeline ?? null,
      stage: properties.dealstage ?? null,
      sourceUrl: this.resolveSourceUrl(
        'deals',
        properties.hs_object_id ?? record.id,
      ),
      sourceStatus: record.archived
        ? SourceStatus.ARCHIVED
        : SourceStatus.ACTIVE,
      sourceCreatedAt: this.toDate(properties.createdate ?? record.createdAt),
      sourceUpdatedAt: this.toDate(
        properties.hs_lastmodifieddate ??
          record.updatedAt ??
          properties.lastmodifieddate,
      ),
    };
  }

  private resolveSourceUrl(
    entity: string,
    sourceId: string | null,
  ): string | null {
    if (!sourceId) {
      return null;
    }

    return `https://app.hubspot.com/${entity}/${sourceId}`;
  }

  private toDate(value?: string | null): Date | null {
    if (!value) {
      return null;
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  private toNumber(value?: string | number | null): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private async getExecutionControl(entityType: EtlEntityType) {
    return this.executionControlRepository.findOne({ where: { entityType } });
  }

  private async updateExecutionControl(
    entityType: EtlEntityType,
    latest: Date | null,
  ) {
    let control = await this.executionControlRepository.findOne({
      where: { entityType },
    });
    const now = new Date();

    if (!control) {
      control = this.executionControlRepository.create({
        entityType,
        lastExecutedAt: now,
        lastProcessedModifiedAt: latest ?? null,
      });
      await this.executionControlRepository.save(control);
      return;
    }

    control.lastExecutedAt = now;
    if (
      latest &&
      (!control.lastProcessedModifiedAt ||
        latest > control.lastProcessedModifiedAt)
    ) {
      control.lastProcessedModifiedAt = latest;
    }

    await this.executionControlRepository.save(control);
  }

  private getLatestDate(
    current: Date | null,
    candidate: Date | null,
  ): Date | null {
    if (!candidate) {
      return current;
    }

    if (!current) {
      return candidate;
    }

    return candidate > current ? candidate : current;
  }
}
