import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { LockService } from './lock.service';
import { PeriodLock } from './entities/period-lock.entity';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver()
export class LockResolver {
  constructor(private readonly lockService: LockService) {}

  @Query(() => PeriodLock, { nullable: true })
  async periodLock(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<PeriodLock | null> {
    return this.lockService.getPeriodLock(year, month);
  }

  @Query(() => Boolean)
  async isMonthLocked(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<boolean> {
    return this.lockService.isMonthLocked(year, month);
  }

  @Mutation(() => PeriodLock)
  async lockPeriod(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
    @Args('reason', { nullable: true }) reason: string,
    @CurrentUser() user: any,
  ): Promise<PeriodLock> {
    return this.lockService.lockPeriod(year, month, reason, user.id);
  }

  @Mutation(() => Boolean)
  async unlockPeriod(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<boolean> {
    return this.lockService.unlockPeriod(year, month);
  }
}
