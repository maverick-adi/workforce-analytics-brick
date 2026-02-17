import { Resolver, Query, Mutation, Args, Int, ID } from '@nestjs/graphql';
import { AnalyticsService } from './analytics.service';
import { DailySummary } from './entities/daily-summary.entity';
import { MonthlySummary } from './entities/monthly-summary.entity';

@Resolver()
export class AnalyticsResolver {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Query(() => [DailySummary])
  async dailySummaries(@Args('date') date: string): Promise<DailySummary[]> {
    return this.analyticsService.getDailySummaries(date);
  }

  @Query(() => DailySummary, { nullable: true })
  async employeeDailySummary(
    @Args('employeeId', { type: () => ID }) employeeId: string,
    @Args('date') date: string,
  ): Promise<DailySummary | null> {
    return this.analyticsService.getEmployeeDailySummary(employeeId, date);
  }

  @Query(() => [MonthlySummary])
  async weeklySummaries(@Args('weekStart') weekStart: string): Promise<MonthlySummary[]> {
    return this.analyticsService.getWeeklySummaries(weekStart);
  }

  @Query(() => [MonthlySummary])
  async monthlySummaries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<MonthlySummary[]> {
    return this.analyticsService.getMonthlySummaries(year, month);
  }

  @Query(() => MonthlySummary, { nullable: true })
  async employeeMonthlySummary(
    @Args('employeeId', { type: () => ID }) employeeId: string,
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<MonthlySummary | null> {
    return this.analyticsService.getEmployeeMonthlySummary(employeeId, year, month);
  }

  @Mutation(() => Int)
  async recomputeDailySummaries(@Args('date') date: string): Promise<number> {
    return this.analyticsService.recomputeDailySummaries(date);
  }

  @Mutation(() => Int)
  async recomputeMonthlySummaries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<number> {
    return this.analyticsService.recomputeMonthlySummaries(year, month);
  }
}
