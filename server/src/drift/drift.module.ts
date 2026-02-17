import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriftService } from './drift.service';
import { DriftResolver } from './drift.resolver';
import { DailySummary } from '../analytics/entities/daily-summary.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { Employee } from '../employee/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DailySummary, MonthlySummary, Employee]),
  ],
  providers: [DriftService, DriftResolver],
})
export class DriftModule {}
