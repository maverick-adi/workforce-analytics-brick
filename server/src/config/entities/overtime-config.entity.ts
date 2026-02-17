import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';
import { Field, ID, Float, ObjectType } from '@nestjs/graphql';

@Entity('overtime_config')
@ObjectType()
export class OvertimeConfig {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ type: 'float', default: 35 })
  @Field(() => Float)
  weeklyThreshold: number; // Default: 35 hours/week

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  dailyThreshold: number | null;

  @Column({ type: 'float', nullable: true })
  @Field(() => Float, { nullable: true })
  monthlyThreshold: number | null;

  @UpdateDateColumn()
  @Field()
  updatedAt: Date;
}
