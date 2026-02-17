import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LockService } from './lock.service';
import { LockResolver } from './lock.resolver';
import { PeriodLock } from './entities/period-lock.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';
import { Employee } from '../employee/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PeriodLock, MonthlySummary, Employee]),
  ],
  providers: [LockService, LockResolver],
})
export class LockModule {}
