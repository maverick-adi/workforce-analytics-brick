import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Field, ID, Float, ObjectType } from '@nestjs/graphql';
import { Employee } from '../../employee/employee.entity';

@Entity('daily_summaries')
@Index(['employeeId', 'date'], { unique: true })
@Index(['date'])
@ObjectType()
export class DailySummary {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column()
  @Field(() => ID)
  employeeId: string;

  @ManyToOne(() => Employee, (employee) => employee.dailySummaries)
  @JoinColumn({ name: 'employeeId' })
  @Field(() => Employee)
  employee: Employee;

  @Column({ type: 'date' })
  @Field()
  date: string; // YYYY-MM-DD

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  plannedHours: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  actualHours: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  drift: number;

  @Column({ type: 'float', default: 0 })
  @Field(() => Float)
  overtimeHours: number;

  @Column({ default: false })
  @Field()
  hasTimeEntry: boolean;

  @Column({ default: false })
  @Field()
  hasPlannedShift: boolean;

  @CreateDateColumn()
  @Field()
  computedAt: Date;
}
