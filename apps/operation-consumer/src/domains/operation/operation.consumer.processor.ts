import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {BullMqOperationEnum} from "@app/types";
import {OperationCreateDto} from "@app/types/dtos";
import { Logger } from "@nestjs/common";
import { OperationRepository } from "@app/repositories";

@Processor(BullMqOperationEnum.operationQueue)
export class OperationConsumerProcessor extends WorkerHost {
    private readonly logger = new Logger(OperationConsumerProcessor.name);

    constructor(private readonly operationRepository: OperationRepository) {
        super();
        this.logger.log(`OperationConsumerProcessor initialized for queue: ${BullMqOperationEnum.operationQueue}`);
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async process(job: Job<OperationCreateDto>): Promise<any> {
        this.logger.log(`Processing job ${job.id} with data:`, job.data);

        try {
            await this.delay(5000);
            const savedOperation = await this.operationRepository.create(job.data);

            this.logger.log(`Job ${job.id} completed successfully after 5 second delay`);
            return {
                operationId: savedOperation._id,
                status: 'completed',
                completedAt: new Date()
            };
        } catch (error) {
            this.logger.error(`Job ${job.id} failed:`, error.stack);
            throw error;
        }
    }

    @OnWorkerEvent('active')
    onActive(job: Job) {
        this.logger.log(`Job ${job.id} is now active`);
    }

    @OnWorkerEvent('completed')
    onCompleted(job: Job) {
        this.logger.log(`Job ${job.id} has been completed`);
    }

    @OnWorkerEvent('failed')
    onFailed(job: Job, err: Error) {
        this.logger.error(`Job ${job.id} has failed:`, err.message);
    }
}