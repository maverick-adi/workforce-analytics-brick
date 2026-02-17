import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LockService } from './lock.service';
import { PeriodLock } from './entities/period-lock.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { BadRequestException } from '@nestjs/common';

describe('LockService', () => {
  let service: LockService;
  let lockRepo: Repository<PeriodLock>;
  let summaryRepo: Repository<MonthlySummary>;

  const mockLockRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockSummaryRepo = {
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LockService,
        { provide: getRepositoryToken(PeriodLock), useValue: mockLockRepo },
        { provide: getRepositoryToken(MonthlySummary), useValue: mockSummaryRepo },
      ],
    }).compile();

    service = module.get<LockService>(LockService);
    lockRepo = module.get<Repository<PeriodLock>>(getRepositoryToken(PeriodLock));
    summaryRepo = module.get<Repository<MonthlySummary>>(getRepositoryToken(MonthlySummary));
  });

  describe('lockPeriod', () => {
    it('should create a lock and update monthly summaries', async () => {
      mockLockRepo.findOne.mockResolvedValue(null);
      mockLockRepo.create.mockReturnValue({ year: 2026, month: 2 });
      
      const result = await service.lockPeriod(2026, 2, 'Finalized', 'user-1');
      expect(result).toBeDefined();
      expect(mockSummaryRepo.update).toHaveBeenCalledWith({ year: 2026, month: 2 }, { isLocked: true });
    });

    it('should throw if already locked', async () => {
      mockLockRepo.findOne.mockResolvedValue({ id: '1' });
      await expect(service.lockPeriod(2026, 2, null, '1')).rejects.toThrow(BadRequestException);
    });
  });
});
