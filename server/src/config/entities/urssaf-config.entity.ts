import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';
import { Field, ID, Float, ObjectType } from '@nestjs/graphql';

@Entity('urssaf_config')
@ObjectType()
export class URSSAFConfig {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ type: 'float', default: 0.45 })
  @Field(() => Float)
  employerChargeRate: number; // Default: 45%

  @Column({ type: 'float', default: 0.22 })
  @Field(() => Float)
  employeeChargeRate: number; // Default: 22%

  @UpdateDateColumn()
  @Field()
  updatedAt: Date;
}
