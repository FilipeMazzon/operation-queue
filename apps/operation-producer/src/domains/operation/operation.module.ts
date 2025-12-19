import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BullMqOperationEnum } from '@app/types';
import { OperationService } from './operation.service';
import { OperationController } from './operation.controller';
import { CryptoUtilModule } from '../../infrastructure/utils/crypto-util/crypto-util.module';

@Module({
  imports: [
      CryptoUtilModule,
      BullModule.registerQueue({
          name: BullMqOperationEnum.operationQueue,
      })
  ],
  controllers: [OperationController],
  providers: [OperationService],
})
export class OperationModule {}
