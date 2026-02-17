import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollService } from './payroll.service';
import { PayrollEntry, PayrollMode } from './entities/payroll-entry.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { URSSAFConfig } from '../config/entities/urssaf-config.entity';
import { BadRequestException } from '@nestjs/common';

describe('PayrollService', () => {
  let service: PayrollService;
  let payrollRepo: Repository<PayrollEntry>;
  let summaryRepo: Repository<MonthlySummary>;
  let urssafRepo: Repository<URSSAFConfig>;

  const mockPayrollRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockSummaryRepo = {
    findOne: jest.fn(),
  };

  const mockUrssafRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayrollService,
        { provide: getRepositoryToken(PayrollEntry), useValue: mockPayrollRepo },
        { provide: getRepositoryToken(MonthlySummary), useValue: mockSummaryRepo },
        { provide: getRepositoryToken(URSSAFConfig), useValue: mockUrssafRepo },
      ],
    }).compile();

    service = module.get<PayrollService>(PayrollService);
    payrollRepo = module.get<Repository<PayrollEntry>>(getRepositoryToken(PayrollEntry));
    summaryRepo = module.get<Repository<MonthlySummary>>(getRepositoryToken(MonthlySummary));
    urssafRepo = module.get<Repository<URSSAFConfig>>(getRepositoryToken(URSSAFConfig));
  });

  describe('createPayrollEntry', () => {
    it('should create an entry and compute charges for Mode B', async () => {
      const summary = { id: 'sum-1', isLocked: false };
      const config = { employerChargeRate: 0.45, employeeChargeRate: 0.22 };
      const input = { 
        monthlySummaryId: 'sum-1', 
        employeeId: 'emp-1', 
        year: 2026, 
        month: 2, 
        mode: PayrollMode.MODE_B, 
        grossSalary: 2000 
      };

      mockSummaryRepo.findOne.mockResolvedValue(summary);
      mockPayrollRepo.findOne.mockResolvedValue(null);
      mockUrssafRepo.findOne.mockResolvedValue(config);
      mockPayrollRepo.create.mockReturnValue({ ...input });
      mockPayrollRepo.save.mockImplementation(e => Promise.resolve(e));

      const result = await service.createPayrollEntry(input);
      expect(result.employerCharges).toBe(900); // 2000 * 0.45
      expect(result.employeeCharges).toBe(440); // 2000 * 0.22
      expect(result.netSalary).toBe(1560); // 2000 - 440
    });

    it('should throw error if period is locked', async () => {
      mockSummaryRepo.findOne.mockResolvedValue({ isLocked: true });
      await expect(service.createPayrollEntry({ monthlySummaryId: 'locked' }))
        .rejects.toThrow(BadRequestException);
    });
  });
});
