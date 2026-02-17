import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollEntry } from '../payroll/entities/payroll-entry.entity';

@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(PayrollEntry)
    private payrollRepository: Repository<PayrollEntry>,
  ) {}

  async generatePayrollCsv(year: number, month: number): Promise<string> {
    const entries = await this.payrollRepository.find({
      where: { year, month },
      relations: ['employee'],
    });

    const headers = ['Name', 'Hours', 'Gross', 'Net', 'Employer Charges', 'Employee Charges'];
    const rows = entries.map(entry => [
      `${entry.employee.firstName} ${entry.employee.lastName}`,
      entry.verifiedHours,
      entry.grossSalary,
      entry.netSalary || 0,
      entry.employerCharges || 0,
      entry.employeeCharges || 0,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    return csvContent;
  }
}
