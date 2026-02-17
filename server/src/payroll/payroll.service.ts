import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollEntry, PayrollMode } from './entities/payroll-entry.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { URSSAFConfig } from '../config/entities/urssaf-config.entity';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(PayrollEntry)
    private payrollRepository: Repository<PayrollEntry>,
    @InjectRepository(MonthlySummary)
    private monthlySummaryRepository: Repository<MonthlySummary>,
    @InjectRepository(URSSAFConfig)
    private urssafConfigRepository: Repository<URSSAFConfig>,
  ) {}

  async createPayrollEntry(data: any): Promise<PayrollEntry> {
    const summary = await this.monthlySummaryRepository.findOne({ where: { id: data.monthlySummaryId } });
    if (!summary || summary.isLocked) {
      throw new BadRequestException('Locked period or summary not found');
    }

    const existing = await this.payrollRepository.findOne({ 
      where: { employeeId: data.employeeId, year: data.year, month: data.month } 
    });
    if (existing) throw new BadRequestException('Payroll entry already exists');

    const entry = this.payrollRepository.create(data as object) as PayrollEntry;
    
    // Auto-compute logic for Mode B if needed, otherwise rely on input
    if (entry.mode === PayrollMode.MODE_B) {
      const config = await this.urssafConfigRepository.findOne({ where: {} });
      if (config) {
        entry.employerCharges = entry.grossSalary * config.employerChargeRate;
        entry.employeeCharges = entry.grossSalary * config.employeeChargeRate;
        entry.netSalary = entry.grossSalary - entry.employeeCharges;
      }
    }

    return this.payrollRepository.save(entry);
  }

  async updatePayrollEntry(id: string, data: any): Promise<PayrollEntry> {
    const entry = await this.payrollRepository.findOne({ where: { id }, relations: ['monthlySummary'] });
    if (!entry || entry.monthlySummary.isLocked) {
      throw new BadRequestException('Entry not found or period locked');
    }
    Object.assign(entry, data);
    return this.payrollRepository.save(entry);
  }

  async deletePayrollEntry(id: string): Promise<boolean> {
    const entry = await this.payrollRepository.findOne({ where: { id }, relations: ['monthlySummary'] });
    if (!entry || entry.monthlySummary.isLocked) return false;
    await this.payrollRepository.remove(entry);
    return true;
  }

  async getPayrollEntries(year: number, month: number): Promise<PayrollEntry[]> {
    return this.payrollRepository.find({ where: { year, month }, relations: ['employee'] });
  }

  async getPayrollEntry(id: string): Promise<PayrollEntry | null> {
    return this.payrollRepository.findOne({ where: { id }, relations: ['employee', 'monthlySummary'] });
  }
}
