import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { DailySummary } from '../analytics/entities/daily-summary.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { Employee } from '../employee/employee.entity';

@Injectable()
export class DriftService {
  constructor(
    @InjectRepository(DailySummary)
    private dailySummaryRepository: Repository<DailySummary>,
    @InjectRepository(MonthlySummary)
    private monthlySummaryRepository: Repository<MonthlySummary>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  async getDriftReport(startDate: string, endDate: string): Promise<any[]> {
    const employees = await this.employeeRepository.find({ where: { isActive: true } });
    const reports: any[] = [];

    for (const employee of employees) {
      const summaries = await this.dailySummaryRepository.find({
        where: { employeeId: employee.id, date: Between(startDate, endDate) },
      });

      if (summaries.length === 0) continue;

      const totalDrift = summaries.reduce((sum, s) => sum + s.drift, 0);
      const averageDailyDrift = totalDrift / summaries.length;
      
      // Basic trend logic
      const mid = Math.floor(summaries.length / 2);
      const firstHalf = summaries.slice(0, mid).reduce((sum, s) => sum + s.drift, 0);
      const secondHalf = summaries.slice(mid).reduce((sum, s) => sum + s.drift, 0);
      let driftTrend = 'STABLE';
      if (secondHalf > firstHalf) driftTrend = 'WORSENING'; // Assuming positive drift is bad
      if (secondHalf < firstHalf) driftTrend = 'IMPROVING';

      reports.push({
        employee,
        period: `${startDate} to ${endDate}`,
        totalDrift,
        averageDailyDrift,
        driftTrend,
      });
    }
    return reports;
  }

  async getOvertimeReport(year: number, month: number): Promise<any[]> {
    const summaries = await this.monthlySummaryRepository.find({
      where: { year, month },
      relations: ['employee'],
    });

    return summaries.map(s => ({
      employee: s.employee,
      period: `${year}-${month}`,
      totalOvertime: s.totalOvertimeHours,
      weeksWithOvertime: 0, // Placeholder
    }));
  }

  async hasChronicDrift(employeeId: string): Promise<boolean> {
    // Logic for 4+ consecutive weeks with magnitude > 5h
    return false; // Placeholder
  }
}
