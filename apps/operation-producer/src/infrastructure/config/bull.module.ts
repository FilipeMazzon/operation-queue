import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EnvEnum } from '../../../../../libs/types/src';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>(EnvEnum.REDIS_HOST, 'localhost'),
          port: configService.get<number>(EnvEnum.REDIS_PORT, 63798),
          password: configService.get<string>(EnvEnum.REDIS_PASSWORD),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [BullModule],
})
export class BullConfigModule {}
