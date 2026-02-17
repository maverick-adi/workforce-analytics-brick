import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Employee } from '../../employee/employee.entity';

@Entity('period_locks')
@Index(['year', 'month'], { unique: true })
@ObjectType()
export class PeriodLock {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ type: 'int' })
  @Field(() => Int)
  year: number;

  @Column({ type: 'int' })
  @Field(() => Int)
  month: number;

  @Column()
  @Field(() => ID)
  lockedBy: string; // Employee UUID

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'lockedBy' })
  @Field(() => Employee)
  locker: Employee;

  @CreateDateColumn()
  @Field()
  lockedAt: Date;

  @Column({ type: 'text', nullable: true })
  @Field(() => String, { nullable: true })
  reason: string | null;

  @Field(() => Boolean)
  get isLocked(): boolean {
    return true;
  }
}
