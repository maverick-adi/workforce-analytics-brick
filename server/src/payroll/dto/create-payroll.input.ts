import { InputType, Field, Int, Float, ID } from '@nestjs/graphql';
import { PayrollMode } from '../entities/payroll-entry.entity';

@InputType()
export class CreatePayrollInput {
  @Field(() => ID)
  employeeId: string;

  @Field(() => Int)
  year: number;

  @Field(() => Int)
  month: number;

  @Field(() => PayrollMode)
  mode: PayrollMode;

  @Field(() => Float)
  verifiedHours: number;

  @Field(() => Float)
  hourlyRate: number;

  @Field(() => Float)
  grossSalary: number;

  @Field(() => Float, { nullable: true })
  netSalary?: number;

  @Field({ nullable: true })
  notes?: string;
}
