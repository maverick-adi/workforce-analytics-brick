import { Resolver, Query, Mutation, Args, Float } from '@nestjs/graphql';
import { ConfigService } from './config.service';
import { URSSAFConfig } from './entities/urssaf-config.entity';
import { OvertimeConfig } from './entities/overtime-config.entity';

@Resolver()
export class ConfigResolver {
  constructor(private readonly configService: ConfigService) {}

  @Query(() => URSSAFConfig)
  async urssafConfig(): Promise<URSSAFConfig> {
    return this.configService.getURSSAFConfig();
  }

  @Query(() => OvertimeConfig)
  async overtimeConfig(): Promise<OvertimeConfig> {
    return this.configService.getOvertimeConfig();
  }

  @Mutation(() => URSSAFConfig)
  async updateURSSAFConfig(
    @Args('employerChargeRate', { type: () => Float }) employerChargeRate: number,
    @Args('employeeChargeRate', { type: () => Float }) employeeChargeRate: number,
  ): Promise<URSSAFConfig> {
    return this.configService.updateURSSAFConfig(employerChargeRate, employeeChargeRate);
  }

  @Mutation(() => OvertimeConfig)
  async updateOvertimeConfig(
    @Args('weeklyThreshold', { type: () => Float }) weeklyThreshold: number,
    @Args('dailyThreshold', { type: () => Float, nullable: true }) dailyThreshold?: number,
    @Args('monthlyThreshold', { type: () => Float, nullable: true }) monthlyThreshold?: number,
  ): Promise<OvertimeConfig> {
    return this.configService.updateOvertimeConfig(weeklyThreshold, dailyThreshold, monthlyThreshold);
  }
}
