import { Resolver, Query, Mutation, Args, Int, ID, Float } from '@nestjs/graphql';
import { PayrollService } from './payroll.service';
import { PayrollEntry, PayrollMode } from './entities/payroll-entry.entity';
import { CreatePayrollInput } from './dto/create-payroll.input';

@Resolver()
export class PayrollResolver {
  constructor(private readonly payrollService: PayrollService) {}

  @Query(() => [PayrollEntry])
  async payrollEntries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<PayrollEntry[]> {
    return this.payrollService.getPayrollEntries(year, month);
  }

  @Query(() => PayrollEntry, { nullable: true })
  async payrollEntry(@Args('id', { type: () => ID }) id: string): Promise<PayrollEntry | null> {
    return this.payrollService.getPayrollEntry(id);
  }

  @Mutation(() => PayrollEntry)
  async createPayrollEntry(
    @Args('data') data: CreatePayrollInput,
  ): Promise<PayrollEntry> {
    return this.payrollService.createPayrollEntry(data);
  }

  @Mutation(() => PayrollEntry)
  async updatePayrollEntry(
    @Args('id', { type: () => ID }) id: string,
    @Args('verifiedHours', { type: () => Float, nullable: true }) verifiedHours?: number,
    @Args('hourlyRate', { type: () => Float, nullable: true }) hourlyRate?: number,
    @Args('grossSalary', { type: () => Float, nullable: true }) grossSalary?: number,
    @Args('netSalary', { type: () => Float, nullable: true }) netSalary?: number,
    @Args('notes', { nullable: true }) notes?: string,
  ): Promise<PayrollEntry> {
    return this.payrollService.updatePayrollEntry(id, { verifiedHours, hourlyRate, grossSalary, netSalary, notes });
  }

  @Mutation(() => Boolean)
  async deletePayrollEntry(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.payrollService.deletePayrollEntry(id);
  }
}
