import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsService } from './analytics.service';
import { DailySummary } from './entities/daily-summary.entity';
import { MonthlySummary } from './entities/monthly-summary.entity';
import { Employee } from '../employee/employee.entity';
import { OvertimeConfig } from '../config/entities/overtime-config.entity';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let dailyRepo: Repository<DailySummary>;
  let monthlyRepo: Repository<MonthlySummary>;
  let employeeRepo: Repository<Employee>;
  let configRepo: Repository<OvertimeConfig>;

  const mockDailyRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockMonthlyRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockEmployeeRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockConfigRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getRepositoryToken(DailySummary), useValue: mockDailyRepo },
        { provide: getRepositoryToken(MonthlySummary), useValue: mockMonthlyRepo },
        { provide: getRepositoryToken(Employee), useValue: mockEmployeeRepo },
        { provide: getRepositoryToken(OvertimeConfig), useValue: mockConfigRepo },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    dailyRepo = module.get<Repository<DailySummary>>(getRepositoryToken(DailySummary));
    monthlyRepo = module.get<Repository<MonthlySummary>>(getRepositoryToken(MonthlySummary));
    employeeRepo = module.get<Repository<Employee>>(getRepositoryToken(Employee));
    configRepo = module.get<Repository<OvertimeConfig>>(getRepositoryToken(OvertimeConfig));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDailySummaries', () => {
    it('should return daily summaries for a date', async () => {
      const summaries = [{ id: '1', date: '2026-02-17' }];
      mockDailyRepo.find.mockResolvedValue(summaries);
      const result = await service.getDailySummaries('2026-02-17');
      expect(result).toEqual(summaries);
      expect(mockDailyRepo.find).toHaveBeenCalledWith({
        where: { date: '2026-02-17' },
        relations: ['employee'],
      });
    });
  });

  describe('recomputeDailySummaries', () => {
    it('should compute summaries for active employees', async () => {
      const employees = [{ id: 'emp-1', isActive: true }];
      const config = { weeklyThreshold: 35 };
      mockEmployeeRepo.find.mockResolvedValue(employees);
      mockConfigRepo.findOne.mockResolvedValue(config);
      mockDailyRepo.findOne.mockResolvedValue(null);
      mockDailyRepo.create.mockReturnValue({ employeeId: 'emp-1', date: '2026-02-17', plannedHours: 0, actualHours: 0 });

      const count = await service.recomputeDailySummaries('2026-02-17');
      expect(count).toBe(1);
      expect(mockDailyRepo.save).toHaveBeenCalled();
    });
  });
});
