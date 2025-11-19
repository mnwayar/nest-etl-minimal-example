import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HubspotService } from './hubspot.service';

@Module({
  imports: [ConfigModule],
  providers: [HubspotService],
  exports: [HubspotService],
})
export class HubspotModule {}
