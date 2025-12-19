import { Test, TestingModule } from '@nestjs/testing';
import { CryptoUtil } from './crypto.util';

describe('CryptoUtil', () => {
  let service: CryptoUtil;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CryptoUtil],
    }).compile();

    service = module.get<CryptoUtil>(CryptoUtil);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
