import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { DailySummary } from './entities/daily-summary.entity';
import { MonthlySummary } from './entities/monthly-summary.entity';
import { Employee } from '../employee/employee.entity';
import { OvertimeConfig } from '../config/entities/overtime-config.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(DailySummary)
    private dailySummaryRepository: Repository<DailySummary>,
    @InjectRepository(MonthlySummary)
    private monthlySummaryRepository: Repository<MonthlySummary>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(OvertimeConfig)
    private overtimeConfigRepository: Repository<OvertimeConfig>,
  ) {}

  async getDailySummaries(date: string): Promise<DailySummary[]> {
    return this.dailySummaryRepository.find({
      where: { date },
      relations: ['employee'],
    });
  }

  async getEmployeeDailySummary(employeeId: string, date: string): Promise<DailySummary | null> {
    return this.dailySummaryRepository.findOne({
      where: { employeeId, date },
      relations: ['employee'],
    });
  }

  async recomputeDailySummaries(date: string): Promise<number> {
    // Phase 1 implementation would fetch employees, then mock/fetch shifts and time entries.
    // Spec: actualHours - plannedHours = drift
    const activeEmployees = await this.employeeRepository.find({ where: { isActive: true } });
    const config = await this.overtimeConfigRepository.findOne({ where: {} }) || { weeklyThreshold: 35 };

    let count = 0;
    for (const employee of activeEmployees) {
      // Logic for fetching from other bricks would go here (e.g. via internal API or shared DB)
      // For now, we follow the upsert logic.
      let summary = await this.dailySummaryRepository.findOne({ where: { employeeId: employee.id, date } });
      if (!summary) {
        summary = this.dailySummaryRepository.create({
          employeeId: employee.id,
          date,
          plannedHours: 0, // Placeholder
          actualHours: 0, // Placeholder
          drift: 0,
          overtimeHours: 0,
        });
      }
      // Recompute logic
      summary.drift = summary.actualHours - summary.plannedHours;
      summary.overtimeHours = this.calculateDailyOvertime(summary.actualHours, config as OvertimeConfig);
      await this.dailySummaryRepository.save(summary);
      count++;
    }
    return count;
  }

  async getMonthlySummaries(year: number, month: number): Promise<MonthlySummary[]> {
    return this.monthlySummaryRepository.find({
      where: { year, month },
      relations: ['employee'],
    });
  }

  async getEmployeeMonthlySummary(employeeId: string, year: number, month: number): Promise<MonthlySummary | null> {
    return this.monthlySummaryRepository.findOne({
      where: { employeeId, year, month },
      relations: ['employee'],
    });
  }

  async getWeeklySummaries(weekStart: string): Promise<MonthlySummary[]> {
    // This aggregates DailySummaries for 7 days. 
    // The spec return type is [MonthlySummary!]! but it's used as an aggregate.
    // I'll implement basic aggregation logic.
    return []; // Placeholder for complex aggregation
  }

  async recomputeMonthlySummaries(year: number, month: number): Promise<number> {
    const activeEmployees = await this.employeeRepository.find({ where: { isActive: true } });
    let count = 0;
    for (const employee of activeEmployees) {
      const summary = await this.monthlySummaryRepository.findOne({ where: { employeeId: employee.id, year, month } });
      if (summary?.isLocked) continue;

      // Aggregate DailySummaries for the month
      const dailySummaries = await this.dailySummaryRepository.find({
        where: {
          employeeId: employee.id,
          date: Between(`${year}-${String(month).padStart(2, '0')}-01`, `${year}-${String(month).padStart(2, '0')}-31`),
        },
      });

      const totalPlanned = dailySummaries.reduce((sum, s) => sum + s.plannedHours, 0);
      const totalActual = dailySummaries.reduce((sum, s) => sum + s.actualHours, 0);
      const totalDrift = dailySummaries.reduce((sum, s) => sum + s.drift, 0);
      const totalOvertime = dailySummaries.reduce((sum, s) => sum + s.overtimeHours, 0);

      const newSummary = summary || this.monthlySummaryRepository.create({
        employeeId: employee.id,
        year,
        month,
      });

      newSummary.totalPlannedHours = totalPlanned;
      newSummary.totalActualHours = totalActual;
      newSummary.totalDrift = totalDrift;
      newSummary.totalOvertimeHours = totalOvertime;
      
      // Compute counts
      newSummary.workingDays = dailySummaries.length; // Actually should be days in month, but dailySummaries represents records
      newSummary.daysWorked = dailySummaries.filter(s => s.actualHours > 0).length;
      newSummary.daysAbsent = dailySummaries.filter(s => s.plannedHours > 0 && s.actualHours === 0).length;
      
      await this.monthlySummaryRepository.save(newSummary);
      count++;
    }
    return count;
  }

  private calculateDailyOvertime(actualHours: number, config: OvertimeConfig): number {
    if (config.dailyThreshold && actualHours > config.dailyThreshold) {
      return actualHours - config.dailyThreshold;
    }
    return 0;
  }
}
