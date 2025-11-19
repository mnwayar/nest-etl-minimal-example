import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EtlService } from './etl.service';

@ApiTags('HubSpot ETL')
@Controller('etl/hubspot')
export class EtlController {
  constructor(private readonly etlService: EtlService) {}

  @Post('run-all')
  @ApiOperation({
    summary:
      'Ejecuta contactos, compañías, deals y asociaciones contra HubSpot',
  })
  runAll() {
    return this.etlService.runAll();
  }

  @Post('contacts')
  @ApiOperation({ summary: 'Sincroniza contactos desde HubSpot' })
  syncContacts() {
    return this.etlService.syncContacts();
  }

  @Post('companies')
  @ApiOperation({ summary: 'Sincroniza compañías desde HubSpot' })
  syncCompanies() {
    return this.etlService.syncCompanies();
  }

  @Post('deals')
  @ApiOperation({ summary: 'Sincroniza deals desde HubSpot' })
  syncDeals() {
    return this.etlService.syncDeals();
  }

  @Post('associations')
  @ApiOperation({
    summary:
      'Sincroniza asociaciones contacto -> compañías/deals desde HubSpot',
  })
  syncAssociations() {
    return this.etlService.syncContactAssociations();
  }
}
