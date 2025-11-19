/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { AppConfig } from '../config/app.config';
import {
  HubspotObjectDto,
  HubspotPagedResponse,
} from './dto/hubspot-object.dto';

interface HubspotAssociationListResponse {
  results?: Array<{
    id?: string;
    to?: { id: string };
    toObjectId?: string;
  }>;
  paging?: {
    next?: {
      after: string;
    };
  };
}

@Injectable()
export class HubspotService {
  private readonly axiosInstance: AxiosInstance;
  private readonly logger = new Logger(HubspotService.name);

  constructor(private readonly configService: ConfigService) {
    const token =
      this.configService.get<AppConfig>('app')?.hubspot.privateAppToken ?? '';

    if (!token) {
      this.logger.warn(
        'HUBSPOT_PRIVATE_APP_TOKEN no configurado; las llamadas a HubSpot fallarán.',
      );
    }

    this.axiosInstance = axios.create({
      baseURL: 'https://api.hubapi.com',
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
        'Content-Type': 'application/json',
      },
    });
  }

  async fetchContactsSince(
    lastModifiedDate?: Date,
  ): Promise<HubspotObjectDto[]> {
    return this.searchObjects(
      'contacts',
      ['email', 'firstname', 'lastname', 'lifecyclestage', 'hs_object_id'],
      lastModifiedDate,
    );
  }

  async fetchCompaniesSince(
    lastModifiedDate?: Date,
  ): Promise<HubspotObjectDto[]> {
    return this.searchObjects(
      'companies',
      ['name', 'domain', 'hs_object_id'],
      lastModifiedDate,
    );
  }

  async fetchDealsSince(lastModifiedDate?: Date): Promise<HubspotObjectDto[]> {
    return this.searchObjects(
      'deals',
      ['dealname', 'amount', 'pipeline', 'dealstage', 'hs_object_id'],
      lastModifiedDate,
    );
  }

  async fetchContactAssociationsForContact(contactSourceId: string): Promise<{
    companies: string[];
    deals: string[];
  }> {
    const [companies, deals] = await Promise.all([
      this.fetchContactAssociationTargets(contactSourceId, 'companies'),
      this.fetchContactAssociationTargets(contactSourceId, 'deals'),
    ]);

    return { companies, deals };
  }

  private async fetchContactAssociationTargets(
    contactSourceId: string,
    targetSegment: 'companies' | 'deals',
  ): Promise<string[]> {
    const identifiers: string[] = [];
    let after: string | undefined;

    do {
      const params: Record<string, any> = { limit: 100 };
      if (after) {
        params.after = after;
      }

      try {
        const { data } =
          await this.axiosInstance.get<HubspotAssociationListResponse>(
            `/crm/v4/objects/contacts/${contactSourceId}/associations/${targetSegment}`,
            { params },
          );

        const ids =
          data.results
            ?.map((result) => result.to?.id ?? result.toObjectId ?? result.id)
            .filter((value): value is string => Boolean(value)) ?? [];
        identifiers.push(...ids);
        after = data.paging?.next?.after;
      } catch (error) {
        this.logger.error(
          `Error fetching associations for contact ${contactSourceId} (${targetSegment}): ${error}`,
        );
        throw error;
      }
    } while (after);

    return identifiers;
  }

  private async searchObjects(
    objectType: 'contacts' | 'companies' | 'deals',
    properties: string[],
    lastModifiedDate?: Date,
  ): Promise<HubspotObjectDto[]> {
    const results: HubspotObjectDto[] = [];
    let after: string | undefined;
    const filterPropertyName =
      objectType === 'contacts' ? 'lastmodifieddate' : 'hs_lastmodifieddate';

    do {
      const body: Record<string, any> = {
        limit: 100,
        properties,
        sorts: [
          {
            propertyName: 'lastmodifieddate',
            direction: 'ASCENDING',
          },
        ],
      };

      if (after) {
        body.after = after;
      }

      if (lastModifiedDate) {
        body.filterGroups = [
          {
            filters: [
              {
                propertyName: filterPropertyName,
                operator: 'GTE',
                value: lastModifiedDate.getTime(),
              },
            ],
          },
        ];
      }

      try {
        //this.logger.debug(body);
        const { data } = await this.axiosInstance.post<
          HubspotPagedResponse<HubspotObjectDto>
        >(`/crm/v3/objects/${objectType}/search`, body);

        results.push(...(data.results ?? []));
        after = data.paging?.next?.after;
      } catch (error) {
        this.logger.error(`Error searching ${objectType}: ${error}`);
        throw error;
      }
    } while (after);

    return results;
  }
}
