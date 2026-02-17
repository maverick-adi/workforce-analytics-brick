import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailySummary } from './entities/daily-summary.entity';
import { MonthlySummary } from './entities/monthly-summary.entity';
import { AnalyticsService } from './analytics.service';
import { AnalyticsResolver } from './analytics.resolver';
import { Employee } from '../employee/employee.entity';
import { OvertimeConfig } from '../config/entities/overtime-config.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DailySummary, MonthlySummary, Employee, OvertimeConfig]),
  ],
  providers: [AnalyticsService, AnalyticsResolver],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
