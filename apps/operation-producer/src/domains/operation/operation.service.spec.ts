import { Test, TestingModule } from '@nestjs/testing';
import { OperationService } from './operation.service';
import { OperationCreateDto } from '../../../../../libs/types/src/dtos';
import { OperationCreateResponseDto } from './dtos/operation-create-response.dto';
import { Logger } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import { BullMqOperationEnum } from '../../../../../libs/types/src';
import { CryptoUtil } from '../../infrastructure/utils/crypto-util/crypto.util';

describe('OperationService', () => {
  let service: OperationService;
  let mockOperationQueue: any;
  let mockCryptoUtil: any;
  let loggerSpy: jest.SpyInstance;

  const mockOperationCreateDto: OperationCreateDto = {
      external_id: 'operation-123',
      amount: 100.50,
      currency: 'USD',
  };

  beforeEach(async () => {
    mockOperationQueue = {
      add: jest.fn(),
    };

    mockCryptoUtil = {
      generateHash: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OperationService,
        {
          provide: getQueueToken(BullMqOperationEnum.operationQueue),
          useValue: mockOperationQueue,
        },
        {
          provide: CryptoUtil,
          useValue: mockCryptoUtil,
        },
      ],
    }).compile();

    service = module.get<OperationService>(OperationService);

    loggerSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
      expect(service).toBeInstanceOf(OperationService);
    });
  });

  describe('createOperation', () => {
    it('should create operation successfully', async () => {
      const mockJobId = 'hashed-operation-id';
      const mockJob = { id: 'job-123' };

      mockCryptoUtil.generateHash.mockReturnValue(mockJobId);
      mockOperationQueue.add.mockResolvedValue(mockJob);

      const result = await service.createOperation(mockOperationCreateDto);

      expect(mockCryptoUtil.generateHash).toHaveBeenCalledWith(mockOperationCreateDto.external_id);
      expect(mockOperationQueue.add).toHaveBeenCalledWith(
        'process-operation',
        {
          ...mockOperationCreateDto,
          createdAt: expect.any(String),
        },
        {
          jobId: mockJobId,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        }
      );
      expect(result).toEqual({
        success: true,
        jobId: mockJob.id,
        message: 'Operation added to processing queue',
        isIdempotent: false,
      });
    });

    it('should handle duplicate job error and return idempotent response', async () => {
      const mockJobId = 'hashed-operation-id';
      const duplicateError = new Error('Job with id already exists');

      mockCryptoUtil.generateHash.mockReturnValue(mockJobId);
      mockOperationQueue.add.mockRejectedValue(duplicateError);

      const result = await service.createOperation(mockOperationCreateDto);

      expect(result).toEqual({
        success: true,
        jobId: mockJobId,
        message: 'Operation already exists for this external_id',
        isIdempotent: true,
      });
    });

    it('should throw error for non-duplicate errors', async () => {
      const mockJobId = 'hashed-operation-id';
      const genericError = new Error('Database connection failed');

      mockCryptoUtil.generateHash.mockReturnValue(mockJobId);
      mockOperationQueue.add.mockRejectedValue(genericError);

      await expect(service.createOperation(mockOperationCreateDto)).rejects.toThrow(genericError);
    });
  });
});