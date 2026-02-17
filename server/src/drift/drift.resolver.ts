import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { DriftService } from './drift.service';
import { ObjectType, Field, Float, ID } from '@nestjs/graphql';
import { Employee } from '../employee/employee.entity';

@ObjectType()
class DriftReport {
  @Field(() => Employee)
  employee: Employee;
  @Field()
  period: string;
  @Field(() => Float)
  totalDrift: number;
  @Field(() => Float)
  averageDailyDrift: number;
  @Field()
  driftTrend: string;
}

@ObjectType()
class OvertimeReport {
  @Field(() => Employee)
  employee: Employee;
  @Field()
  period: string;
  @Field(() => Float)
  totalOvertime: number;
  @Field(() => Int)
  weeksWithOvertime: number;
}

@Resolver()
export class DriftResolver {
  constructor(private readonly driftService: DriftService) {}

  @Query(() => [DriftReport])
  async driftReport(
    @Args('startDate') startDate: string,
    @Args('endDate') endDate: string,
  ): Promise<DriftReport[]> {
    return this.driftService.getDriftReport(startDate, endDate);
  }

  @Query(() => [OvertimeReport])
  async overtimeReport(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<OvertimeReport[]> {
    return this.driftService.getOvertimeReport(year, month);
  }
}
