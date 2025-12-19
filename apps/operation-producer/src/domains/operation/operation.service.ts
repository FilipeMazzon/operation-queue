import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { BullMqOperationEnum } from '../../../../../libs/types/src';
import { Queue } from 'bullmq';
import { CryptoUtil } from '../../infrastructure/utils/crypto-util/crypto.util';
import { OperationCreateDto } from '../../../../../libs/types/src/dtos';
import { OperationCreateResponseDto } from './dtos/operation-create-response.dto';

@Injectable()
export class OperationService {
  constructor(
    @InjectQueue(BullMqOperationEnum.operationQueue)
    private readonly operationQueue: Queue,
    private readonly cryptoUtil: CryptoUtil,
  ) {}

  async createOperation(operationCreateDto: OperationCreateDto): Promise<OperationCreateResponseDto> {
    // Create deterministic job ID from patientId
    const jobId = this.cryptoUtil.generateHash(operationCreateDto.external_id);

    try {
      const job = await this.operationQueue.add(
        'process-operation',
        {
          ...operationCreateDto,
          createdAt: new Date().toISOString(),
        },
        {
          jobId, // BullMQ will reject duplicate jobIds
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      );

      return {
        success: true,
        jobId: job.id,
        message: 'Operation added to processing queue',
        isIdempotent: false,
      };
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('Job with id')) {
        // Job already exists
        return {
          success: true,
          jobId,
          message: 'Operation already exists for this external_id',
          isIdempotent: true,
        };
      }
      throw error;
    }
  }
}
