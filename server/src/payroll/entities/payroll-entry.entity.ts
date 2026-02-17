import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index, OneToOne } from 'typeorm';
import { Field, ID, Int, Float, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Employee } from '../../employee/employee.entity';
import { MonthlySummary } from '../../analytics/entities/monthly-summary.entity';

export enum PayrollMode {
  MODE_A = 'MODE_A', // Manual gross/net entry
  MODE_B = 'MODE_B', // URSSAF charge estimation
}

registerEnumType(PayrollMode, {
  name: 'PayrollMode',
});

@Entity('payroll_entries')
@Index(['employeeId', 'year', 'month'], { unique: true })
@ObjectType()
export class PayrollEntry {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column()
  @Field(() => ID)
  monthlySummaryId: string;

  @OneToOne(() => MonthlySummary, (summary) => summary.payrollEntry)
  @JoinColumn({ name: 'monthlySummaryId' })
  @Field(() => MonthlySummary)
  monthlySummary: MonthlySummary;

  @Column()
  @Field(() => ID)
  employeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employeeId' })
  @Field(() => Employee)
  employee: Employee;

  @Column({ type: 'int' })
  @Field(() => Int)
  year: number;

  @Column({ type: 'int' })
  @Field(() => Int)
  month: number;

  @Column({ type: 'text' }) // enum in DB, text for simplicity in some setups, but using enum decorator
  @Field(() => PayrollMode)
  mode: PayrollMode;

  @Column({ type: 'float' })
  @Field(() => Float)
  verifiedHours: number;

  @Column({ type: 'float' })
  @Field(() => Float)
  hourlyRate: number;

  @Column({ type: 'float' })
  @Field(() => Float)
  grossSalary: number;

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  netSalary: number | null;

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  employerCharges: number | null;

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  employeeCharges: number | null;

  @Column({ type: 'text', nullable: true })
  @Field(() => String, { nullable: true })
  notes: string | null;

  @CreateDateColumn()
  @Field()
  createdAt: Date;

  @UpdateDateColumn()
  @Field()
  updatedAt: Date;
}
