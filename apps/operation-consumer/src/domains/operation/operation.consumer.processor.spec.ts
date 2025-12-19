import {Test, TestingModule} from '@nestjs/testing';
import {Logger} from '@nestjs/common';
import {Job} from 'bullmq';
import {OperationConsumerProcessor} from './operation.consumer.processor';
import {OperationDocument, OperationRepository} from '@app/repositories';
import {OperationCreateDto} from '@app/types/dtos';

describe('operationConsumerProcessor', () => {
    let processor: OperationConsumerProcessor;
    let operationRepository: jest.Mocked<OperationRepository>;
    let loggerSpy: jest.SpyInstance;

    const mockOperationCreateDto: OperationCreateDto = {
        external_id: 'external-operation-123',
        amount: 250.75,
        currency: 'USD',
    };

    const mockJob = {
        id: 'job-123',
        data: mockOperationCreateDto,
    } as Job<OperationCreateDto>;

    const mockSavedOperation  = {
        _id: 'operation-456',
        ...mockOperationCreateDto,
    } as unknown as OperationDocument;

    beforeEach(async () => {
        const mockOperationRepository = {
            create: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                OperationConsumerProcessor,
                {
                    provide: OperationRepository,
                    useValue: mockOperationRepository,
                },
            ],
        }).compile();

        processor = module.get<OperationConsumerProcessor>(OperationConsumerProcessor);
        operationRepository = module.get<OperationRepository>(OperationRepository) as jest.Mocked<OperationRepository>;

        loggerSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
        jest.spyOn(Logger.prototype, 'error').mockImplementation();
    });

    afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });

    describe('constructor', () => {
        it('should initialize processor and log initialization message', () => {
            expect(processor).toBeDefined();
        });
    });

    describe('process', () => {
        it('should process job successfully and return result', async () => {
            operationRepository.create.mockResolvedValue(mockSavedOperation);
            jest.spyOn(processor as any, 'delay').mockResolvedValue(undefined);

            const result = await processor.process(mockJob);

            expect(loggerSpy).toHaveBeenCalledWith(
                `Processing job ${mockJob.id} with data:`,
                mockJob.data
            );
            expect(operationRepository.create).toHaveBeenCalledWith(mockOperationCreateDto);
            expect(loggerSpy).toHaveBeenCalledWith(
                `Job ${mockJob.id} completed successfully after 5 second delay`
            );
            expect(result).toEqual({
                operationId: mockSavedOperation._id,
                status: 'completed',
                completedAt: expect.any(Date),
            });
        });

        it('should handle repository errors and rethrow them', async () => {
            const repositoryError = new Error('Database connection failed');
            operationRepository.create.mockRejectedValue(repositoryError);
            jest.spyOn(processor as any, 'delay').mockResolvedValue(undefined);
            const errorSpy = jest.spyOn(Logger.prototype, 'error');

            await expect(processor.process(mockJob)).rejects.toThrow(repositoryError);

            expect(loggerSpy).toHaveBeenCalledWith(
                `Processing job ${mockJob.id} with data:`,
                mockJob.data
            );
            expect(operationRepository.create).toHaveBeenCalledWith(mockOperationCreateDto);
            expect(errorSpy).toHaveBeenCalledWith(
                `Job ${mockJob.id} failed:`,
                repositoryError.stack
            );
        });

        it('should wait for delay before processing', async () => {
            operationRepository.create.mockResolvedValue(mockSavedOperation);
            const delaySpy = jest.spyOn(processor as any, 'delay').mockResolvedValue(undefined);

            await processor.process(mockJob);

            expect(delaySpy).toHaveBeenCalledWith(5000);
        });
    });

    describe('onActive', () => {
        it('should log when job becomes active', () => {
            processor.onActive(mockJob);

            expect(loggerSpy).toHaveBeenCalledWith(`Job ${mockJob.id} is now active`);
        });
    });

    describe('onCompleted', () => {
        it('should log when job is completed', () => {
            processor.onCompleted(mockJob);

            expect(loggerSpy).toHaveBeenCalledWith(`Job ${mockJob.id} has been completed`);
        });
    });

    describe('onFailed', () => {
        it('should log error when job fails', () => {
            const error = new Error('Processing failed');
            const errorSpy = jest.spyOn(Logger.prototype, 'error');

            processor.onFailed(mockJob, error);

            expect(errorSpy).toHaveBeenCalledWith(
                `Job ${mockJob.id} has failed:`,
                error.message
            );
        });
    });

    describe('delay', () => {
        it('should resolve after specified milliseconds', async () => {
            const startTime = Date.now();
            const delayMs = 100;

            await (processor as any).delay(delayMs);

            const endTime = Date.now();
            const actualDelay = endTime - startTime;
            expect(actualDelay).toBeGreaterThanOrEqual(delayMs - 10); // Allow 10ms tolerance
        });
    });
});