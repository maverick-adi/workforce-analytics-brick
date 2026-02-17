import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index, OneToOne } from 'typeorm';
import { Field, ID, Int, Float, ObjectType } from '@nestjs/graphql';
import { Employee } from '../../employee/employee.entity';
import { PayrollEntry } from '../../payroll/entities/payroll-entry.entity';

@Entity('monthly_summaries')
@Index(['employeeId', 'year', 'month'], { unique: true })
@ObjectType()
export class MonthlySummary {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column()
  @Field(() => ID)
  employeeId: string;

  @ManyToOne(() => Employee, (employee) => employee.monthlySummaries)
  @JoinColumn({ name: 'employeeId' })
  @Field(() => Employee)
  employee: Employee;

  @Column({ type: 'int' })
  @Field(() => Int)
  year: number;

  @Column({ type: 'int' })
  @Field(() => Int)
  month: number; // 1-12

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  totalPlannedHours: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  totalActualHours: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  totalDrift: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  totalOvertimeHours: number;

  @Column({ type: 'int', default: 0 })
  @Field(() => Int)
  workingDays: number;

  @Column({ type: 'int', default: 0 })
  @Field(() => Int)
  daysWorked: number;

  @Column({ type: 'int', default: 0 })
  @Field(() => Int)
  daysAbsent: number;

  @Column({ default: false })
  @Field()
  isLocked: boolean;

  @OneToOne(() => PayrollEntry, (entry) => entry.monthlySummary)
  @Field(() => PayrollEntry, { nullable: true })
  payrollEntry: PayrollEntry;

  @CreateDateColumn()
  @Field()
  computedAt: Date;
}
