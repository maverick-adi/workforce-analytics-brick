import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OvertimeConfig } from './entities/overtime-config.entity';
import { URSSAFConfig } from './entities/urssaf-config.entity';

@Injectable()
export class ConfigService {
  constructor(
    @InjectRepository(OvertimeConfig)
    private overtimeRepository: Repository<OvertimeConfig>,
    @InjectRepository(URSSAFConfig)
    private urssafRepository: Repository<URSSAFConfig>,
  ) {}

  async getURSSAFConfig(): Promise<URSSAFConfig> {
    let config = await this.urssafRepository.findOne({ where: {} });
    if (!config) {
      config = this.urssafRepository.create();
      await this.urssafRepository.save(config);
    }
    return config;
  }

  async getOvertimeConfig(): Promise<OvertimeConfig> {
    let config = await this.overtimeRepository.findOne({ where: {} });
    if (!config) {
      config = this.overtimeRepository.create();
      await this.overtimeRepository.save(config);
    }
    return config;
  }

  async updateURSSAFConfig(employerRate: number, employeeRate: number): Promise<URSSAFConfig> {
    const config = await this.getURSSAFConfig();
    config.employerChargeRate = employerRate;
    config.employeeChargeRate = employeeRate;
    return this.urssafRepository.save(config);
  }

  async updateOvertimeConfig(weekly: number, daily?: number, monthly?: number): Promise<OvertimeConfig> {
    const config = await this.getOvertimeConfig();
    config.weeklyThreshold = weekly;
    if (daily !== undefined) config.dailyThreshold = daily;
    if (monthly !== undefined) config.monthlyThreshold = monthly;
    return this.overtimeRepository.save(config);
  }
}
