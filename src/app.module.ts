import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import appConfig from './config/app.config';
import databaseConfig, { DatabaseConfig } from './config/database.config';
import { CrmModule } from './crm/crm.module';
import { HubspotModule } from './hubspot/hubspot.module';
import { EtlModule } from './etl/etl.module';
import { ApiModule } from './api/api.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get<DatabaseConfig>('database');
        return {
          type: 'postgres',
          host: dbConfig?.host ?? 'localhost',
          port: dbConfig?.port ?? 5432,
          username: dbConfig?.username ?? 'postgres',
          password: dbConfig?.password ?? 'postgres',
          database: dbConfig?.database ?? 'hubspot_etl',
          autoLoadEntities: true,
          synchronize: true, // En producción utilizar migraciones en lugar de synchronize
        };
      },
    }),
    CrmModule,
    HubspotModule,
    EtlModule,
    ApiModule,
  ],
})
export class AppModule {}
