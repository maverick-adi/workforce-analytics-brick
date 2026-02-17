import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PeriodLock } from './entities/period-lock.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';

@Injectable()
export class LockService {
  constructor(
    @InjectRepository(PeriodLock)
    private lockRepository: Repository<PeriodLock>,
    @InjectRepository(MonthlySummary)
    private monthlySummaryRepository: Repository<MonthlySummary>,
  ) {}

  async lockPeriod(year: number, month: number, reason: string | null, userId: string): Promise<PeriodLock> {
    const existing = await this.lockRepository.findOne({ where: { year, month } });
    if (existing) throw new BadRequestException('Period already locked');

    const lock = this.lockRepository.create({ year, month, reason, lockedBy: userId });
    await this.lockRepository.save(lock);

    // Update all monthly summaries for this period to locked
    await this.monthlySummaryRepository.update({ year, month }, { isLocked: true });

    return lock;
  }

  async unlockPeriod(year: number, month: number): Promise<boolean> {
    const lock = await this.lockRepository.findOne({ where: { year, month } });
    if (!lock) return false;

    await this.lockRepository.remove(lock);
    await this.monthlySummaryRepository.update({ year, month }, { isLocked: false });

    return true;
  }

  async getPeriodLock(year: number, month: number): Promise<PeriodLock | null> {
    return this.lockRepository.findOne({ where: { year, month }, relations: ['locker'] });
  }

  async isMonthLocked(year: number, month: number): Promise<boolean> {
    const lock = await this.lockRepository.findOne({ where: { year, month } });
    return !!lock;
  }
}
