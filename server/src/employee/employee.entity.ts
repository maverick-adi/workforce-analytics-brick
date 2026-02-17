import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Field, ID, Float, ObjectType } from '@nestjs/graphql';
import { DailySummary } from '../analytics/entities/daily-summary.entity';
import { MonthlySummary } from '../analytics/entities/monthly-summary.entity';

@Entity('employees')
@ObjectType()
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ nullable: false })
  @Field()
  firstName: string;

  @Column({ nullable: false })
  @Field()
  lastName: string;

  @Column({ nullable: false })
  @Field()
  role: string;

  @Column({ type: 'float', default: 8.0 })
  @Field(() => Float)
  defaultDailyCapacityHours: number;

  @Column({ default: true })
  @Field()
  isActive: boolean;

  @CreateDateColumn()
  @Field()
  createdAt: Date;

  @OneToMany(() => DailySummary, (summary) => summary.employee)
  @Field(() => [DailySummary], { nullable: 'items' })
  dailySummaries: DailySummary[];

  @OneToMany(() => MonthlySummary, (summary) => summary.employee)
  @Field(() => [MonthlySummary], { nullable: 'items' })
  monthlySummaries: MonthlySummary[];
}
