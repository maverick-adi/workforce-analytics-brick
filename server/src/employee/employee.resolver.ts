import { Resolver, Query, Args, ID } from '@nestjs/graphql';
import { EmployeeService } from './employee.service';
import { Employee } from './employee.entity';

@Resolver(() => Employee)
export class EmployeeResolver {
  constructor(private readonly employeeService: EmployeeService) {}

  @Query(() => [Employee])
  async employees(
    @Args('activeOnly', { nullable: true }) activeOnly?: boolean,
  ): Promise<Employee[]> {
    return this.employeeService.findAll(activeOnly);
  }

  @Query(() => Employee, { nullable: true })
  async employee(@Args('id', { type: () => ID }) id: string): Promise<Employee | null> {
    return this.employeeService.findOne(id);
  }
}
