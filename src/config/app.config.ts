import { registerAs } from '@nestjs/config';

export interface AppConfig {
  port: number;
  hubspot: {
    privateAppToken: string;
  };
}

export default registerAs(
  'app',
  (): AppConfig => ({
    port: Number(process.env.PORT ?? 3000),
    hubspot: {
      privateAppToken: process.env.HUBSPOT_PRIVATE_APP_TOKEN ?? '',
    },
  }),
);
