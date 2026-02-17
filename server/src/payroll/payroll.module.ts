import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayrollService } from './payroll.service';
import { PayrollResolver } from './payroll.resolver';
import { PayrollEntry } from './entities/payroll-entry.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { URSSAFConfig } from '../config/entities/urssaf-config.entity';
import { Employee } from '../employee/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PayrollEntry, MonthlySummary, URSSAFConfig, Employee]),
  ],
  providers: [PayrollService, PayrollResolver],
})
export class PayrollModule {}
