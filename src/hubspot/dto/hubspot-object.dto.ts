export interface HubspotObjectDto {
  id: string;
  properties: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
  archived?: boolean;
  archivedAt?: string;
}

export interface HubspotAssociationDto {
  contactSourceId: string;
  targetSourceId: string;
  targetType: string;
  updatedAt?: string;
}

export interface HubspotPagedResponse<T> {
  results: T[];
  paging?: {
    next?: {
      after: string;
    };
  };
}
