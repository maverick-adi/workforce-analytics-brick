import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from './config.service';
import { OvertimeConfig } from './entities/overtime-config.entity';
import { URSSAFConfig } from './entities/urssaf-config.entity';

describe('ConfigService', () => {
  let service: ConfigService;
  let overtimeRepo: Repository<OvertimeConfig>;
  let urssafRepo: Repository<URSSAFConfig>;

  const mockOvertimeRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockUrssafRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfigService,
        { provide: getRepositoryToken(OvertimeConfig), useValue: mockOvertimeRepo },
        { provide: getRepositoryToken(URSSAFConfig), useValue: mockUrssafRepo },
      ],
    }).compile();

    service = module.get<ConfigService>(ConfigService);
    overtimeRepo = module.get<Repository<OvertimeConfig>>(getRepositoryToken(OvertimeConfig));
    urssafRepo = module.get<Repository<URSSAFConfig>>(getRepositoryToken(URSSAFConfig));
  });

  it('should return URSSAF config, creating it if not exists', async () => {
    mockUrssafRepo.findOne.mockResolvedValue(null);
    mockUrssafRepo.create.mockReturnValue({ employerChargeRate: 0.45 });

    const result = await service.getURSSAFConfig();
    expect(result.employerChargeRate).toBe(0.45);
    expect(mockUrssafRepo.save).toHaveBeenCalled();
  });

  it('should update Overtime config', async () => {
    const config = { weeklyThreshold: 35 };
    mockOvertimeRepo.findOne.mockResolvedValue(config);
    mockOvertimeRepo.save.mockImplementation(c => Promise.resolve(c));

    const result = await service.updateOvertimeConfig(40);
    expect(result.weeklyThreshold).toBe(40);
  });
});
