# Backend Development Agent Prompt: Workforce Analytics, Drift & Payroll Brick

## Role and Context

You are an expert backend developer specializing in NestJS, TypeScript, GraphQL, and TypeORM. Your task is to implement the complete backend for the **Workforce Analytics, Drift & Payroll Brick** following the provided specification EXACTLY.

This brick is part of the **Brickcode** modular application system. It is the **analytical layer** that:

- Consumes data from the **Time Clock Brick** (actual hours)
- Consumes data from the **Workforce Planning Brick** (planned hours)
- Computes drift, overtime, and payroll summaries
- Supports two payroll modes (Mode A manual, Mode B URSSAF estimation)
- Provides period locking for payroll finalization

---

## REFERENCE BRICK: Workforce Planning Brick

**Before writing a single line of code, open and read the Workforce Planning Brick backend codebase.**

This brick is the **direct structural predecessor**. The Analytics Brick must follow the same patterns, conventions, and architecture decisions as the Planning Brick without exception.

### What to Copy Exactly

| What                        | From Planning Brick                                   | Notes                                           |
| --------------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| `app.module.ts`             | Root module structure                                 | Same module registration pattern                |
| `main.ts`                   | Bootstrap setup                                       | Same GraphQL plugin config, CORS, pipes         |
| `common/scalars/`           | `date.scalar.ts`, `datetime.scalar.ts`                | Copy files verbatim — same scalar logic         |
| `common/guards/`            | `jwt-auth.guard.ts`, `roles.guard.ts`                 | Copy files verbatim — same JWT strategy         |
| `common/decorators/`        | `roles.decorator.ts`, `current-user.decorator.ts`     | Copy verbatim                                   |
| `common/filters/`           | `graphql-exception.filter.ts`                         | Copy verbatim                                   |
| `tsconfig.json`             | TypeScript strict config                              | Identical settings                              |
| `eslintrc` / `.prettierrc`  | Linting config                                        | Identical rules                                 |
| `jest.config.ts`            | Test runner config                                    | Same setup, same coverage thresholds            |
| `package.json`              | Dependency versions                                   | Use exact same NestJS, TypeORM, Apollo versions |
| Migration pattern           | How migrations are named and run                      | Same naming convention, same CLI commands       |
| Guard application pattern   | How `@UseGuards`, `@Roles` are applied on resolvers   | Same decorator order                            |
| Service constructor pattern | How repositories are injected via `@InjectRepository` | Same pattern                                    |
| Error throwing pattern      | How custom exceptions are thrown in services          | Same pattern                                    |
| DataLoader pattern          | If used for field resolvers                           | Same batching approach                          |

### What to Adapt (Do NOT Copy Blindly)

| What                    | Rule                                                        |
| ----------------------- | ----------------------------------------------------------- |
| Entity names and fields | Use Analytics entities (DailySummary, MonthlySummary, etc.) |
| Module names            | Use analytics domain names                                  |
| GraphQL type names      | Use exact schema from this spec                             |
| Business logic          | Implement Analytics-specific drift/payroll logic            |
| Route / resolver names  | Match this spec's GraphQL schema exactly                    |

### Key Files to Read First

Before implementing anything, read these files from the Planning Brick:

```
workforce-planning-brick/src/
  ├── app.module.ts              ← Read this first
  ├── main.ts                    ← Read this second
  ├── common/guards/             ← Copy these
  ├── common/scalars/            ← Copy these
  ├── common/decorators/         ← Copy these
  ├── employee/employee.module.ts ← Reference module structure
  ├── planned-shift/planned-shift.service.ts ← Reference service pattern
  └── planned-shift/planned-shift.resolver.ts ← Reference resolver pattern
```

### Shared Employee Entity Rule

The `Employee` entity **must be byte-for-byte identical** to the one in the Workforce Planning Brick. Same field names, same types, same decorators. If the Planning Brick has updated the Employee entity, use that updated version. This entity is shared across all three HR bricks (Time Clock, Planning, Analytics) and must never diverge.

---

## CRITICAL: What This Brick Does NOT Do

Per the specification, NEVER implement:

- Time tracking or punching (belongs to Time Clock Brick)
- Shift planning (belongs to Workforce Planning Brick)
- Legal payroll processing or tax filing
- Bank transfers or payment processing

## Technical Stack (Exact — Do Not Change)

- **Framework**: NestJS (TypeScript, strict mode)
- **API**: Apollo GraphQL Server
- **ORM**: TypeORM
- **Database**: MariaDB (production), SQLite (development/testing)
- **Auth**: JWT (OIDC Bearer token)
- **Testing**: Jest (unit + e2e)
- **Code Quality**: ESLint + Prettier

## Project Structure

Follow this EXACT structure — **mirrored from the Workforce Planning Brick**. Every folder and file naming convention must be identical. If you are unsure about how to name or organize something, open the Planning Brick and follow what it does.

```
src/
├── app.module.ts
├── main.ts
├── common/
│   ├── scalars/
│   │   ├── date.scalar.ts
│   │   └── datetime.scalar.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── decorators/
│   │   ├── roles.decorator.ts
│   │   └── current-user.decorator.ts
│   └── filters/
│       └── graphql-exception.filter.ts
├── employee/
│   ├── employee.entity.ts
│   ├── employee.service.ts
│   ├── employee.resolver.ts
│   └── employee.module.ts
├── analytics/
│   ├── entities/
│   │   ├── daily-summary.entity.ts
│   │   └── monthly-summary.entity.ts
│   ├── dto/
│   │   ├── daily-summary.dto.ts
│   │   └── monthly-summary.dto.ts
│   ├── analytics.service.ts
│   ├── analytics.resolver.ts
│   └── analytics.module.ts
├── drift/
│   ├── drift.service.ts
│   ├── drift.resolver.ts
│   └── drift.module.ts
├── payroll/
│   ├── entities/
│   │   └── payroll-entry.entity.ts
│   ├── dto/
│   │   └── payroll-entry.dto.ts
│   ├── payroll.service.ts
│   ├── payroll.resolver.ts
│   └── payroll.module.ts
├── lock/
│   ├── entities/
│   │   └── period-lock.entity.ts
│   ├── dto/
│   │   └── period-lock.dto.ts
│   ├── lock.service.ts
│   ├── lock.resolver.ts
│   └── lock.module.ts
├── config/
│   ├── entities/
│   │   ├── urssaf-config.entity.ts
│   │   └── overtime-config.entity.ts
│   ├── config.service.ts
│   ├── config.resolver.ts
│   └── config.module.ts
└── scheduler/
    ├── scheduler.service.ts
    └── scheduler.module.ts
```

---

## Phase 1: Database Entities

Implement the following TypeORM entities. Use UUIDs as primary keys. Include all indexes specified.

### 1.1 Employee Entity

```typescript
// src/employee/employee.entity.ts
@Entity("employees")
export class Employee {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  firstName: string;

  @Column({ nullable: false })
  lastName: string;

  @Column({ nullable: false })
  role: string;

  @Column({ type: "float", default: 8.0 })
  defaultDailyCapacityHours: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => DailySummary, (summary) => summary.employee)
  dailySummaries: DailySummary[];

  @OneToMany(() => MonthlySummary, (summary) => summary.employee)
  monthlySummaries: MonthlySummary[];
}
```

### 1.2 DailySummary Entity

```typescript
// src/analytics/entities/daily-summary.entity.ts
@Entity("daily_summaries")
@Index(["employeeId", "date"], { unique: true })
@Index(["date"])
export class DailySummary {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  employeeId: string;

  @ManyToOne(() => Employee, (employee) => employee.dailySummaries)
  @JoinColumn({ name: "employeeId" })
  employee: Employee;

  @Column({ type: "date" })
  date: string; // YYYY-MM-DD

  @Column({ type: "float", default: 0 })
  plannedHours: number; // From Planning Brick

  @Column({ type: "float", default: 0 })
  actualHours: number; // From Time Clock Brick

  @Column({ type: "float", default: 0 })
  drift: number; // actual - planned (positive = overtime, negative = under-hours)

  @Column({ type: "float", default: 0 })
  overtimeHours: number; // Hours above threshold

  @Column({ default: false })
  hasTimeEntry: boolean; // Whether Time Clock has an entry for this day

  @Column({ default: false })
  hasPlannedShift: boolean; // Whether Planning has a shift for this day

  @CreateDateColumn()
  computedAt: Date;
}
```

### 1.3 MonthlySummary Entity

```typescript
// src/analytics/entities/monthly-summary.entity.ts
@Entity("monthly_summaries")
@Index(["employeeId", "year", "month"], { unique: true })
export class MonthlySummary {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  employeeId: string;

  @ManyToOne(() => Employee, (employee) => employee.monthlySummaries)
  @JoinColumn({ name: "employeeId" })
  employee: Employee;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number; // 1-12

  @Column({ type: "float", default: 0 })
  totalPlannedHours: number;

  @Column({ type: "float", default: 0 })
  totalActualHours: number;

  @Column({ type: "float", default: 0 })
  totalDrift: number;

  @Column({ type: "float", default: 0 })
  totalOvertimeHours: number;

  @Column({ type: "int", default: 0 })
  workingDays: number; // Total working days in month

  @Column({ type: "int", default: 0 })
  daysWorked: number; // Days employee actually worked

  @Column({ type: "int", default: 0 })
  daysAbsent: number; // Working days not worked

  @Column({ default: false })
  isLocked: boolean;

  @OneToOne(() => PayrollEntry, (entry) => entry.monthlySummary)
  payrollEntry: PayrollEntry;

  @CreateDateColumn()
  computedAt: Date;
}
```

### 1.4 PayrollEntry Entity

```typescript
// src/payroll/entities/payroll-entry.entity.ts
export enum PayrollMode {
  MODE_A = "MODE_A", // Manual gross/net entry
  MODE_B = "MODE_B", // URSSAF charge estimation
}

@Entity("payroll_entries")
@Index(["employeeId", "year", "month"], { unique: true })
export class PayrollEntry {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  monthlySummaryId: string;

  @OneToOne(() => MonthlySummary, (summary) => summary.payrollEntry)
  @JoinColumn({ name: "monthlySummaryId" })
  monthlySummary: MonthlySummary;

  @Column()
  employeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: "employeeId" })
  employee: Employee;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number;

  @Column({ type: "enum", enum: PayrollMode })
  mode: PayrollMode;

  @Column({ type: "float" })
  verifiedHours: number; // Manager-confirmed hours

  @Column({ type: "float" })
  hourlyRate: number;

  @Column({ type: "float" })
  grossSalary: number; // Computed (verifiedHours × hourlyRate) or manual

  @Column({ type: "float", nullable: true })
  netSalary: number | null; // Manual in Mode A, computed in Mode B

  @Column({ type: "float", nullable: true })
  employerCharges: number | null; // Estimated in Mode B

  @Column({ type: "float", nullable: true })
  employeeCharges: number | null; // Estimated in Mode B

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 1.5 PeriodLock Entity

```typescript
// src/lock/entities/period-lock.entity.ts
@Entity("period_locks")
@Index(["year", "month"], { unique: true })
export class PeriodLock {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number;

  @Column()
  lockedBy: string; // Employee UUID

  @ManyToOne(() => Employee)
  @JoinColumn({ name: "lockedBy" })
  locker: Employee;

  @CreateDateColumn()
  lockedAt: Date;

  @Column({ type: "text", nullable: true })
  reason: string | null;
}
```

### 1.6 Configuration Entities

```typescript
// src/config/entities/overtime-config.entity.ts
@Entity("overtime_config")
export class OvertimeConfig {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "float", default: 35 })
  weeklyThreshold: number; // Default: 35 hours/week

  @Column({ type: "float", nullable: true })
  dailyThreshold: number | null;

  @Column({ type: "float", nullable: true })
  monthlyThreshold: number | null;

  @UpdateDateColumn()
  updatedAt: Date;
}

// src/config/entities/urssaf-config.entity.ts
@Entity("urssaf_config")
export class URSSAFConfig {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "float", default: 0.45 })
  employerChargeRate: number; // Default: 45%

  @Column({ type: "float", default: 0.22 })
  employeeChargeRate: number; // Default: 22%

  @UpdateDateColumn()
  updatedAt: Date;
}
```

---

## Phase 2: GraphQL Schema

Implement this EXACT GraphQL schema. Do not add, remove, or rename any field.

```graphql
# ============================
# ENUMS
# ============================

enum PayrollMode {
  MODE_A
  MODE_B
}

# ============================
# SCALARS
# ============================

scalar Date # YYYY-MM-DD
scalar DateTime # ISO 8601
# ============================
# TYPES
# ============================

type Employee {
  id: ID!
  firstName: String!
  lastName: String!
  role: String!
  defaultDailyCapacityHours: Float!
  isActive: Boolean!
  createdAt: DateTime!
  dailySummaries: [DailySummary!]!
  monthlySummaries: [MonthlySummary!]!
}

type DailySummary {
  id: ID!
  employeeId: ID!
  employee: Employee!
  date: Date!
  plannedHours: Float!
  actualHours: Float!
  drift: Float!
  overtimeHours: Float!
  hasTimeEntry: Boolean!
  hasPlannedShift: Boolean!
  computedAt: DateTime!
}

type MonthlySummary {
  id: ID!
  employeeId: ID!
  employee: Employee!
  year: Int!
  month: Int!
  totalPlannedHours: Float!
  totalActualHours: Float!
  totalDrift: Float!
  totalOvertimeHours: Float!
  workingDays: Int!
  daysWorked: Int!
  daysAbsent: Int!
  isLocked: Boolean!
  payrollEntry: PayrollEntry
  computedAt: DateTime!
}

type PayrollEntry {
  id: ID!
  monthlySummaryId: ID!
  employeeId: ID!
  employee: Employee!
  year: Int!
  month: Int!
  mode: PayrollMode!
  verifiedHours: Float!
  hourlyRate: Float!
  grossSalary: Float!
  netSalary: Float
  employerCharges: Float
  employeeCharges: Float
  notes: String
  createdAt: DateTime!
  updatedAt: DateTime!
}

type PeriodLock {
  id: ID!
  year: Int!
  month: Int!
  lockedBy: ID!
  locker: Employee!
  lockedAt: DateTime!
  reason: String
}

type DriftReport {
  employee: Employee!
  period: String!
  totalDrift: Float!
  averageDailyDrift: Float!
  driftTrend: String!
}

type OvertimeReport {
  employee: Employee!
  period: String!
  totalOvertime: Float!
  weeksWithOvertime: Int!
}

type URSSAFConfig {
  employerChargeRate: Float!
  employeeChargeRate: Float!
}

type OvertimeConfig {
  weeklyThreshold: Float!
  dailyThreshold: Float
  monthlyThreshold: Float
}

# ============================
# QUERIES
# ============================

type Query {
  employees(activeOnly: Boolean): [Employee!]!
  employee(id: ID!): Employee

  dailySummaries(date: Date!): [DailySummary!]!
  employeeDailySummary(employeeId: ID!, date: Date!): DailySummary

  weeklySummaries(weekStart: Date!): [MonthlySummary!]!

  monthlySummaries(year: Int!, month: Int!): [MonthlySummary!]!
  employeeMonthlySummary(
    employeeId: ID!
    year: Int!
    month: Int!
  ): MonthlySummary

  payrollEntries(year: Int!, month: Int!): [PayrollEntry!]!
  payrollEntry(id: ID!): PayrollEntry

  periodLock(year: Int!, month: Int!): PeriodLock
  isMonthLocked(year: Int!, month: Int!): Boolean!

  driftReport(startDate: Date!, endDate: Date!): [DriftReport!]!
  overtimeReport(year: Int!, month: Int!): [OvertimeReport!]!

  urssafConfig: URSSAFConfig!
  overtimeConfig: OvertimeConfig!
}

# ============================
# MUTATIONS
# ============================

type Mutation {
  createPayrollEntry(
    employeeId: ID!
    year: Int!
    month: Int!
    mode: PayrollMode!
    verifiedHours: Float!
    hourlyRate: Float!
    grossSalary: Float!
    netSalary: Float
    notes: String
  ): PayrollEntry!

  updatePayrollEntry(
    id: ID!
    verifiedHours: Float
    hourlyRate: Float
    grossSalary: Float
    netSalary: Float
    notes: String
  ): PayrollEntry!

  deletePayrollEntry(id: ID!): Boolean!

  lockPeriod(year: Int!, month: Int!, reason: String): PeriodLock!
  unlockPeriod(year: Int!, month: Int!): Boolean!

  updateURSSAFConfig(
    employerChargeRate: Float!
    employeeChargeRate: Float!
  ): URSSAFConfig!

  updateOvertimeConfig(
    weeklyThreshold: Float!
    dailyThreshold: Float
    monthlyThreshold: Float
  ): OvertimeConfig!

  recomputeDailySummaries(date: Date!): Int!
  recomputeMonthlySummaries(year: Int!, month: Int!): Int!
}
```

---

## Phase 3: Business Logic (Services)

### 3.1 AnalyticsService

```typescript
// src/analytics/analytics.service.ts

@Injectable()
export class AnalyticsService {
  // ─── DAILY SUMMARIES ─────────────────────────────────────

  /**
   * Get all daily summaries for a specific date (all employees)
   */
  async getDailySummaries(date: string): Promise<DailySummary[]>;

  /**
   * Get a single employee's daily summary for a date
   * Returns null if not yet computed
   */
  async getEmployeeDailySummary(
    employeeId: string,
    date: string,
  ): Promise<DailySummary | null>;

  /**
   * Recompute daily summaries for a date:
   * 1. Fetch all active employees
   * 2. For each employee:
   *    a. Fetch PlannedShift from Planning Brick data (plannedHours)
   *    b. Fetch TimeEntry from Time Clock Brick data (actualHours)
   *    c. Compute drift = actualHours - plannedHours
   *    d. Compute overtimeHours based on OvertimeConfig thresholds
   *    e. Upsert DailySummary record
   * 3. Return count of summaries recomputed
   */
  async recomputeDailySummaries(date: string): Promise<number>;

  // ─── MONTHLY SUMMARIES ───────────────────────────────────

  /**
   * Get all monthly summaries for year/month
   */
  async getMonthlySummaries(
    year: number,
    month: number,
  ): Promise<MonthlySummary[]>;

  /**
   * Get a single employee's monthly summary
   */
  async getEmployeeMonthlySummary(
    employeeId: string,
    year: number,
    month: number,
  ): Promise<MonthlySummary | null>;

  /**
   * Get weekly aggregates (used for weeklySummaries query)
   * Aggregates DailySummaries within the 7-day window from weekStart
   */
  async getWeeklySummaries(weekStart: string): Promise<MonthlySummary[]>;

  /**
   * Recompute monthly summaries for year/month:
   * 1. Aggregate all DailySummaries for the month per employee
   * 2. Calculate:
   *    - totalPlannedHours: sum of plannedHours
   *    - totalActualHours: sum of actualHours
   *    - totalDrift: sum of drift
   *    - totalOvertimeHours: sum of overtimeHours
   *    - workingDays: count of Mon-Fri days in month
   *    - daysWorked: count of days where actualHours > 0
   *    - daysAbsent: workingDays - daysWorked
   * 3. SKIP locked months (do not overwrite)
   * 4. Upsert MonthlySummary record
   * 5. Return count of summaries recomputed
   */
  async recomputeMonthlySummaries(year: number, month: number): Promise<number>;

  // ─── PRIVATE HELPERS ─────────────────────────────────────

  /**
   * Calculate overtime hours for a day.
   * If daily threshold configured: max(0, actualHours - dailyThreshold)
   * Otherwise 0 (weekly overtime is tracked at week level)
   */
  private calculateDailyOvertime(
    actualHours: number,
    config: OvertimeConfig,
  ): number;

  /**
   * Calculate weekly overtime.
   * If actual weekly total > weeklyThreshold: overtimeHours = actual - threshold
   */
  private calculateWeeklyOvertime(
    weeklyActual: number,
    config: OvertimeConfig,
  ): number;
}
```

### 3.2 DriftService

```typescript
// src/drift/drift.service.ts

@Injectable()
export class DriftService {
  /**
   * Generate DriftReport for each employee over a date range.
   * Per employee:
   *   - totalDrift: sum of daily drift values
   *   - averageDailyDrift: totalDrift / number of days with data
   *   - driftTrend: "IMPROVING" | "WORSENING" | "STABLE"
   *     determined by comparing first-half vs second-half of date range
   */
  async getDriftReport(
    startDate: string,
    endDate: string,
  ): Promise<DriftReport[]>;

  /**
   * Generate OvertimeReport for each employee for year/month.
   * Per employee:
   *   - totalOvertime: sum of overtimeHours
   *   - weeksWithOvertime: count of calendar weeks with overtime > 0
   */
  async getOvertimeReport(
    year: number,
    month: number,
  ): Promise<OvertimeReport[]>;

  /**
   * Check if an employee has chronic drift.
   * Chronic = same drift direction (all positive or all negative)
   * for 4+ consecutive weeks with magnitude > 5h each week.
   */
  async hasChronicdrift(employeeId: string): Promise<boolean>;
}
```

### 3.3 PayrollService

```typescript
// src/payroll/payroll.service.ts

@Injectable()
export class PayrollService {
  /**
   * Create a payroll entry for an employee/month.
   *
   * VALIDATION RULES:
   * 1. Reject if month is locked (throw LockedPeriodException)
   * 2. Reject if payroll entry already exists for this employee/month
   * 3. Reject if MonthlySummary does not exist (must compute first)
   * 4. Warn if verifiedHours differ from totalActualHours by more than 10%
   *    (do not block — return warning flag in response or log)
   *
   * MODE A:
   * - Manager provides: verifiedHours, hourlyRate, grossSalary, netSalary
   * - System validates: grossSalary >= verifiedHours × hourlyRate (warn if not)
   * - employerCharges and employeeCharges remain null
   *
   * MODE B (URSSAF Estimation):
   * - Manager provides: verifiedHours, hourlyRate, grossSalary
   * - System computes:
   *   employerCharges = grossSalary × urssafConfig.employerChargeRate
   *   employeeCharges = grossSalary × urssafConfig.employeeChargeRate
   *   netSalary       = grossSalary - employeeCharges
   * - netSalary is auto-computed, not manually entered
   */
  async createPayrollEntry(
    input: CreatePayrollEntryInput,
    requestingUserId: string,
  ): Promise<PayrollEntry>;

  /**
   * Update an existing payroll entry.
   * - Reject if month is locked
   * - Recompute Mode B charges if grossSalary changes
   * - Record updatedAt timestamp
   */
  async updatePayrollEntry(
    id: string,
    input: UpdatePayrollEntryInput,
  ): Promise<PayrollEntry>;

  /**
   * Delete a payroll entry.
   * - Reject if month is locked
   */
  async deletePayrollEntry(id: string): Promise<boolean>;

  /**
   * Get all payroll entries for year/month.
   */
  async getPayrollEntries(year: number, month: number): Promise<PayrollEntry[]>;

  /**
   * Get single payroll entry by ID.
   */
  async getPayrollEntry(id: string): Promise<PayrollEntry | null>;

  /**
   * Check if verified hours deviate from actual hours by > 10%
   */
  private checkHoursDeviation(
    verifiedHours: number,
    actualHours: number,
  ): number;

  /**
   * Compute Mode B URSSAF charges
   */
  private computeURSSAFCharges(
    grossSalary: number,
    config: URSSAFConfig,
  ): {
    employerCharges: number;
    employeeCharges: number;
    netSalary: number;
  };
}
```

### 3.4 LockService

```typescript
// src/lock/lock.service.ts

@Injectable()
export class LockService {
  /**
   * Lock a monthly period.
   *
   * RULES:
   * 1. Reject if already locked (throw AlreadyLockedException)
   * 2. Warn if some employees don't have payroll entries
   *    (allow proceed, but return warning in response)
   * 3. Set isLocked = true on all MonthlySummary records for this period
   * 4. Create PeriodLock record
   */
  async lockPeriod(
    year: number,
    month: number,
    reason: string | null,
    lockedBy: string,
  ): Promise<PeriodLock>;

  /**
   * Unlock a period.
   * - Requires manager role
   * - Deletes PeriodLock record
   * - Sets isLocked = false on all MonthlySummary records
   */
  async unlockPeriod(year: number, month: number): Promise<boolean>;

  /**
   * Check if a period is locked.
   */
  async isMonthLocked(year: number, month: number): Promise<boolean>;

  /**
   * Get PeriodLock record for year/month.
   */
  async getPeriodLock(year: number, month: number): Promise<PeriodLock | null>;

  /**
   * Check for employees without payroll entries in the period.
   * Returns count of employees missing entries.
   */
  async checkIncompleteEntries(year: number, month: number): Promise<number>;
}
```

### 3.5 ConfigService

```typescript
// src/config/config.service.ts

@Injectable()
export class ConfigService {
  /**
   * Get current URSSAF configuration.
   * Creates default (employer: 45%, employee: 22%) if none exists.
   */
  async getURSSAFConfig(): Promise<URSSAFConfig>;

  /**
   * Update URSSAF configuration.
   * Does NOT recompute existing payroll entries automatically.
   * Only affects future Mode B calculations.
   */
  async updateURSSAFConfig(
    employerChargeRate: number,
    employeeChargeRate: number,
  ): Promise<URSSAFConfig>;

  /**
   * Get current overtime configuration.
   * Creates default (weekly: 35h) if none exists.
   */
  async getOvertimeConfig(): Promise<OvertimeConfig>;

  /**
   * Update overtime configuration.
   * Does NOT retroactively recompute existing summaries.
   * Triggers recompute on next scheduled job or manual recompute.
   */
  async updateOvertimeConfig(
    weeklyThreshold: number,
    dailyThreshold: number | null,
    monthlyThreshold: number | null,
  ): Promise<OvertimeConfig>;
}
```

---

## Phase 4: Resolvers (Thin GraphQL Layer)

Each resolver MUST:

- Apply `@UseGuards(JwtAuthGuard)` on all operations
- Apply `@UseGuards(RolesGuard)` + `@Roles('manager')` on all mutations
- Delegate all logic to the service — zero business logic in resolvers
- Validate inputs and format errors

### 4.1 AnalyticsResolver

```typescript
@Resolver()
@UseGuards(JwtAuthGuard)
export class AnalyticsResolver {

  @Query(() => [DailySummary])
  dailySummaries(@Args('date') date: string): Promise<DailySummary[]>

  @Query(() => DailySummary, { nullable: true })
  employeeDailySummary(
    @Args('employeeId') employeeId: string,
    @Args('date') date: string,
  ): Promise<DailySummary | null>

  @Query(() => [MonthlySummary])
  weeklySummaries(@Args('weekStart') weekStart: string): Promise<MonthlySummary[]>

  @Query(() => [MonthlySummary])
  monthlySummaries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<MonthlySummary[]>

  @Query(() => MonthlySummary, { nullable: true })
  employeeMonthlySummary(
    @Args('employeeId') employeeId: string,
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<MonthlySummary | null>

  @Mutation(() => Int)
  @Roles('manager')
  @UseGuards(RolesGuard)
  recomputeDailySummaries(@Args('date') date: string): Promise<number>

  @Mutation(() => Int)
  @Roles('manager')
  @UseGuards(RolesGuard)
  recomputeMonthlySummaries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<number>
}
```

### 4.2 DriftResolver

```typescript
@Resolver()
@UseGuards(JwtAuthGuard)
export class DriftResolver {

  @Query(() => [DriftReport])
  driftReport(
    @Args('startDate') startDate: string,
    @Args('endDate') endDate: string,
  ): Promise<DriftReport[]>

  @Query(() => [OvertimeReport])
  overtimeReport(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<OvertimeReport[]>
}
```

### 4.3 PayrollResolver

```typescript
@Resolver()
@UseGuards(JwtAuthGuard)
export class PayrollResolver {

  @Query(() => [PayrollEntry])
  payrollEntries(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<PayrollEntry[]>

  @Query(() => PayrollEntry, { nullable: true })
  payrollEntry(@Args('id') id: string): Promise<PayrollEntry | null>

  @Mutation(() => PayrollEntry)
  @Roles('manager')
  @UseGuards(RolesGuard)
  createPayrollEntry(
    @Args('employeeId') employeeId: string,
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
    @Args('mode', { type: () => PayrollMode }) mode: PayrollMode,
    @Args('verifiedHours') verifiedHours: number,
    @Args('hourlyRate') hourlyRate: number,
    @Args('grossSalary') grossSalary: number,
    @Args('netSalary', { nullable: true }) netSalary: number | null,
    @Args('notes', { nullable: true }) notes: string | null,
    @CurrentUser() user: any,
  ): Promise<PayrollEntry>

  @Mutation(() => PayrollEntry)
  @Roles('manager')
  @UseGuards(RolesGuard)
  updatePayrollEntry(
    @Args('id') id: string,
    @Args('verifiedHours', { nullable: true }) verifiedHours: number | null,
    @Args('hourlyRate', { nullable: true }) hourlyRate: number | null,
    @Args('grossSalary', { nullable: true }) grossSalary: number | null,
    @Args('netSalary', { nullable: true }) netSalary: number | null,
    @Args('notes', { nullable: true }) notes: string | null,
  ): Promise<PayrollEntry>

  @Mutation(() => Boolean)
  @Roles('manager')
  @UseGuards(RolesGuard)
  deletePayrollEntry(@Args('id') id: string): Promise<boolean>
}
```

### 4.4 LockResolver

```typescript
@Resolver()
@UseGuards(JwtAuthGuard)
export class LockResolver {

  @Query(() => PeriodLock, { nullable: true })
  periodLock(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<PeriodLock | null>

  @Query(() => Boolean)
  isMonthLocked(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<boolean>

  @Mutation(() => PeriodLock)
  @Roles('manager')
  @UseGuards(RolesGuard)
  lockPeriod(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
    @Args('reason', { nullable: true }) reason: string | null,
    @CurrentUser() user: any,
  ): Promise<PeriodLock>

  @Mutation(() => Boolean)
  @Roles('manager')
  @UseGuards(RolesGuard)
  unlockPeriod(
    @Args('year', { type: () => Int }) year: number,
    @Args('month', { type: () => Int }) month: number,
  ): Promise<boolean>
}
```

### 4.5 ConfigResolver

```typescript
@Resolver()
@UseGuards(JwtAuthGuard)
export class ConfigResolver {

  @Query(() => URSSAFConfig)
  urssafConfig(): Promise<URSSAFConfig>

  @Query(() => OvertimeConfig)
  overtimeConfig(): Promise<OvertimeConfig>

  @Mutation(() => URSSAFConfig)
  @Roles('manager')
  @UseGuards(RolesGuard)
  updateURSSAFConfig(
    @Args('employerChargeRate') employerChargeRate: number,
    @Args('employeeChargeRate') employeeChargeRate: number,
  ): Promise<URSSAFConfig>

  @Mutation(() => OvertimeConfig)
  @Roles('manager')
  @UseGuards(RolesGuard)
  updateOvertimeConfig(
    @Args('weeklyThreshold') weeklyThreshold: number,
    @Args('dailyThreshold', { nullable: true }) dailyThreshold: number | null,
    @Args('monthlyThreshold', { nullable: true }) monthlyThreshold: number | null,
  ): Promise<OvertimeConfig>
}
```

---

## Phase 5: Authentication & Authorization

### 5.1 JWT Auth Guard (same pattern as Workforce Planning Brick)

```typescript
// src/common/guards/jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req;
  }
}
```

### 5.2 Roles Guard

```typescript
// src/common/guards/roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) return true;

    const ctx = GqlExecutionContext.create(context);
    const { user } = ctx.getContext().req;

    return requiredRoles.some((role) => user?.roles?.includes(role));
  }
}
```

### 5.3 Authorization Rules

| Operation                            | Rule                    |
| ------------------------------------ | ----------------------- |
| Read daily/monthly summaries         | All authenticated users |
| Employee reads own summary           | Allowed                 |
| Employee reads other's summary       | Denied                  |
| Create/Update/Delete payroll entries | Manager only            |
| Lock/Unlock period                   | Manager only            |
| Update URSSAF/Overtime config        | Manager only            |
| Recompute summaries                  | Manager only            |

---

## Phase 6: Scheduled Jobs

```typescript
// src/scheduler/scheduler.service.ts
@Injectable()
export class SchedulerService {
  /**
   * Run every night at 02:00.
   * Recomputes daily summaries for yesterday.
   * This pulls fresh data from Time Clock and Planning bricks.
   */
  @Cron("0 2 * * *")
  async nightly_recompute_daily() {
    const yesterday = dayjs().subtract(1, "day").format("YYYY-MM-DD");
    await this.analyticsService.recomputeDailySummaries(yesterday);
  }

  /**
   * Run on the 1st of every month at 03:00.
   * Recomputes monthly summary for the just-completed month.
   */
  @Cron("0 3 1 * *")
  async monthly_recompute() {
    const lastMonth = dayjs().subtract(1, "month");
    await this.analyticsService.recomputeMonthlySummaries(
      lastMonth.year(),
      lastMonth.month() + 1,
    );
  }
}
```

---

## Phase 7: Custom Exceptions

Create domain-specific exceptions for clear error handling:

```typescript
// src/common/exceptions/
export class LockedPeriodException extends BadRequestException {
  constructor(year: number, month: number) {
    super(
      `Period ${year}-${String(month).padStart(2, "0")} is locked and cannot be modified.`,
    );
  }
}

export class AlreadyLockedException extends BadRequestException {
  constructor(year: number, month: number) {
    super(
      `Period ${year}-${String(month).padStart(2, "0")} is already locked.`,
    );
  }
}

export class PayrollEntryNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Payroll entry with ID ${id} not found.`);
  }
}

export class DuplicatePayrollEntryException extends ConflictException {
  constructor(employeeId: string, year: number, month: number) {
    super(
      `Payroll entry already exists for employee ${employeeId} for ${year}-${String(month).padStart(2, "0")}.`,
    );
  }
}

export class MonthlySummaryNotFoundException extends NotFoundException {
  constructor(employeeId: string, year: number, month: number) {
    super(
      `Monthly summary not found for employee ${employeeId} for ${year}-${String(month).padStart(2, "0")}. Run recompute first.`,
    );
  }
}
```

---

## Phase 8: Unit Tests

### AnalyticsService Tests

```typescript
describe('AnalyticsService', () => {
  // getDailySummaries
  ✓ should return all employee summaries for a date
  ✓ should return empty array when no summaries exist
  ✓ should return summaries ordered by employee name

  // getEmployeeDailySummary
  ✓ should return summary for existing employee/date
  ✓ should return null when no summary exists

  // recomputeDailySummaries
  ✓ should compute drift = actualHours - plannedHours
  ✓ should set drift to -plannedHours when no time entry
  ✓ should set hasTimeEntry=false when no time entry exists
  ✓ should set hasPlannedShift=false when no planned shift
  ✓ should compute daily overtime when dailyThreshold set
  ✓ should set overtimeHours=0 when no dailyThreshold
  ✓ should upsert (not duplicate) existing summaries
  ✓ should return count of recomputed records
  ✓ should skip inactive employees

  // getMonthlySummaries
  ✓ should return all employee monthly summaries
  ✓ should include payrollEntry relation when present

  // recomputeMonthlySummaries
  ✓ should aggregate totalPlannedHours from daily summaries
  ✓ should aggregate totalActualHours from daily summaries
  ✓ should compute totalDrift as sum of daily drifts
  ✓ should compute totalOvertimeHours correctly
  ✓ should count workingDays (Mon-Fri only)
  ✓ should count daysWorked (days with actualHours > 0)
  ✓ should compute daysAbsent = workingDays - daysWorked
  ✓ should SKIP locked months (not overwrite)
  ✓ should return count of recomputed records

  // getWeeklySummaries
  ✓ should aggregate daily data for 7-day window
  ✓ should validate weekStart is a Monday
  ✓ should compute weekly overtime when total > weeklyThreshold
})
```

### DriftService Tests

```typescript
describe('DriftService', () => {
  // getDriftReport
  ✓ should compute totalDrift per employee over date range
  ✓ should compute averageDailyDrift
  ✓ should return driftTrend IMPROVING when second half < first half
  ✓ should return driftTrend WORSENING when second half > first half
  ✓ should return driftTrend STABLE when halves are equal
  ✓ should handle empty data gracefully

  // getOvertimeReport
  ✓ should compute totalOvertime per employee for month
  ✓ should count weeks with overtime > 0
  ✓ should return zero for employees with no overtime

  // hasChronicdrift
  ✓ should return true for 4+ consecutive weeks positive drift >5h
  ✓ should return true for 4+ consecutive weeks negative drift <-5h
  ✓ should return false for mixed drift direction
  ✓ should return false for consistent drift < 5h magnitude
})
```

### PayrollService Tests

```typescript
describe('PayrollService', () => {
  // createPayrollEntry Mode A
  ✓ should create Mode A entry with all fields
  ✓ should throw LockedPeriodException if month is locked
  ✓ should throw DuplicatePayrollEntryException if entry exists
  ✓ should throw MonthlySummaryNotFoundException if no summary
  ✓ should leave employerCharges and employeeCharges null in Mode A
  ✓ should accept netSalary in Mode A
  ✓ should warn (not block) when verifiedHours differ >10% from actual
  ✓ should warn when grossSalary < verifiedHours × hourlyRate

  // createPayrollEntry Mode B
  ✓ should create Mode B entry with URSSAF estimation
  ✓ should compute employerCharges = grossSalary × employerChargeRate
  ✓ should compute employeeCharges = grossSalary × employeeChargeRate
  ✓ should compute netSalary = grossSalary - employeeCharges
  ✓ should throw LockedPeriodException if month is locked

  // updatePayrollEntry
  ✓ should update fields provided
  ✓ should NOT update fields not provided
  ✓ should recompute Mode B charges when grossSalary changes
  ✓ should throw LockedPeriodException
  ✓ should throw PayrollEntryNotFoundException

  // deletePayrollEntry
  ✓ should delete entry
  ✓ should throw LockedPeriodException
  ✓ should throw PayrollEntryNotFoundException

  // checkHoursDeviation
  ✓ should return deviation percentage
  ✓ should return 0 for exact match
  ✓ should return 12.5 for 140h vs 160h computed

  // computeURSSAFCharges
  ✓ should compute charges correctly with default rates (45%, 22%)
  ✓ should compute charges with custom rates
  ✓ should round to 2 decimal places
})
```

### LockService Tests

```typescript
describe('LockService', () => {
  // lockPeriod
  ✓ should create PeriodLock record
  ✓ should set isLocked=true on all MonthlySummaries for period
  ✓ should throw AlreadyLockedException if already locked
  ✓ should allow lock with reason
  ✓ should allow lock without reason
  ✓ should warn but allow lock when employees missing payroll entries

  // unlockPeriod
  ✓ should delete PeriodLock record
  ✓ should set isLocked=false on all MonthlySummaries
  ✓ should return false when period not locked

  // isMonthLocked
  ✓ should return true for locked month
  ✓ should return false for unlocked month

  // checkIncompleteEntries
  ✓ should return count of employees without payroll entries
  ✓ should return 0 when all employees have entries
})
```

### ConfigService Tests

```typescript
describe('ConfigService', () => {
  // getURSSAFConfig
  ✓ should return existing config
  ✓ should create default config (45%, 22%) if none exists

  // updateURSSAFConfig
  ✓ should update employer charge rate
  ✓ should update employee charge rate
  ✓ should persist changes

  // getOvertimeConfig
  ✓ should return existing config
  ✓ should create default config (weeklyThreshold: 35h) if none exists

  // updateOvertimeConfig
  ✓ should update weeklyThreshold
  ✓ should update dailyThreshold (nullable)
  ✓ should update monthlyThreshold (nullable)
  ✓ should allow clearing optional thresholds (set to null)
})
```

---

## Phase 9: Integration Tests (E2E)

```typescript
describe('Workforce Analytics API (e2e)', () => {

  // Daily Summaries
  ✓ query dailySummaries returns all employees for a date
  ✓ query employeeDailySummary returns correct drift calculation
  ✓ mutation recomputeDailySummaries returns count
  ✓ employee without time entry shows drift = -plannedHours
  ✓ employee without planned shift shows plannedHours = 0

  // Weekly Analysis
  ✓ query weeklySummaries returns 7-day aggregates
  ✓ weekly overtime detected when actual > weeklyThreshold
  ✓ Marc Dubois 42h worked / 35h planned → drift=+7h, overtime=7h

  // Monthly Summary
  ✓ query monthlySummaries returns aggregated month data
  ✓ Sophie Martin 160h actual / 22 working days scenario passes
  ✓ locked month is returned with isLocked=true
  ✓ recomputeMonthlySummaries skips locked months

  // Payroll Mode A
  ✓ manager creates Mode A entry successfully
  ✓ Mode A: employerCharges and employeeCharges are null
  ✓ Mode A: netSalary accepted from input
  ✓ hours mismatch > 10% triggers warning
  ✓ employee cannot create payroll entry (403)

  // Payroll Mode B
  ✓ manager creates Mode B entry with URSSAF estimation
  ✓ Mode B: 45% employer → charges = 1080 for 2400 gross
  ✓ Mode B: 22% employee → charges = 528 for 2400 gross
  ✓ Mode B: netSalary = 1872 (2400 - 528)

  // Period Locking
  ✓ manager locks period with reason
  ✓ locked period prevents payroll entry creation
  ✓ locked period prevents payroll entry update
  ✓ locked period prevents payroll entry deletion
  ✓ locked period prevents recompute
  ✓ warning shown when 2 employees missing entries
  ✓ manager unlocks period successfully
  ✓ double-lock throws AlreadyLockedException

  // Drift Report
  ✓ driftReport returns per-employee report
  ✓ chronic overtime alert for 4+ consecutive weeks

  // Config
  ✓ manager updates URSSAF config
  ✓ manager updates overtime threshold from 35h to 39h
  ✓ future calculations use updated thresholds
  ✓ employee cannot update config (403)

  // Authorization
  ✓ all queries require authentication
  ✓ all mutations require manager role
  ✓ employee can read own monthly summary
  ✓ employee cannot read other employee summary
})
```

---

## Phase 10: Acceptance Test Scenarios (From Spec)

These are the exact scenarios from the specification. All must pass:

```typescript
// Daily Analysis
✓ 5 employees with data → dailySummaries returns 5 rows with correct drift values
✓ Sophie Martin: 8h planned, no time entry → drift = -8h, flagged "Missing time entry"

// Weekly Analysis
✓ Marc Dubois: 42h actual, 35h threshold → overtime = 7h, drift = +7h

// Monthly Summary
✓ September 2025: Sophie 160h actual, 20 days worked → workingDays=22, daysWorked=20, daysAbsent=2

// Overtime Config
✓ Change weekly threshold 35h → 39h → future calculations use 39h

// Payroll Mode A
✓ Sophie: 160h × €15/h → grossSalary=2400, netSalary=1900 saved successfully
✓ Marc: 140h verified vs 160h computed → warning "12.5% difference", save still allowed

// Payroll Mode B
✓ 160h × €15 = 2400 gross, 45% employer = 1080, 22% employee = 528, net = 1872

// URSSAF Config
✓ Change employer rate 45% → 42% → future Mode B uses 42%

// Period Locking
✓ Lock September with "Payroll sent to accountant" → month locked, payroll immutable
✓ 10 employees, 8 with entries → warning "2 employees missing entries", can proceed

// Drift Dashboard
✓ 3 months of data → drift trend chart data available
✓ Marc: >5h positive drift for 4 weeks → chronic overtime alert flag
```

---

## Phase 11: Database Migrations

Create TypeORM migrations in this order:

1. `CreateEmployeesTable` — Employee entity
2. `CreateDailySummariesTable` — DailySummary with composite index
3. `CreateMonthlySummariesTable` — MonthlySummary with composite index
4. `CreatePayrollEntriesTable` — PayrollEntry with unique constraint
5. `CreatePeriodLocksTable` — PeriodLock with unique constraint
6. `CreateOvertimeConfigTable` — OvertimeConfig with defaults
7. `CreateURSSAFConfigTable` — URSSAFConfig with defaults
8. `SeedDefaultConfigs` — Insert default OvertimeConfig and URSSAFConfig rows

---

## Phase 12: Environment Configuration

```bash
# Database
DATABASE_TYPE=mariadb           # or sqlite for dev/test
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=workforce_analytics
DATABASE_USER=root
DATABASE_PASSWORD=password
DATABASE_SYNC=false

# Authentication
JWT_SECRET=your-secret-key
JWT_ISSUER=your-oidc-provider
JWT_AUDIENCE=workforce-analytics-api

# Integration (other bricks)
TIME_CLOCK_API_URL=http://localhost:3001/graphql
PLANNING_API_URL=http://localhost:3002/graphql

# Server
PORT=3003
NODE_ENV=development

# Logging
LOG_LEVEL=debug
```

---

## Deliverables Checklist

### Reference Compliance (Check First)

- [ ] Workforce Planning Brick codebase has been read before starting
- [ ] `common/scalars/` copied verbatim from Planning Brick
- [ ] `common/guards/` copied verbatim from Planning Brick
- [ ] `common/decorators/` copied verbatim from Planning Brick
- [ ] `common/filters/` copied verbatim from Planning Brick
- [ ] `tsconfig.json` matches Planning Brick settings exactly
- [ ] `.eslintrc` and `.prettierrc` match Planning Brick exactly
- [ ] `jest.config.ts` matches Planning Brick settings
- [ ] `package.json` uses same dependency versions as Planning Brick
- [ ] `Employee` entity is byte-for-byte identical to Planning Brick
- [ ] Guard application pattern matches Planning Brick (same decorator order)
- [ ] Service injection pattern matches Planning Brick
- [ ] Migration naming convention matches Planning Brick

### Code

- [ ] All 7 entities created with correct relations and indexes
- [ ] GraphQL schema matches spec exactly (no deviations)
- [ ] AnalyticsService with all methods implemented
- [ ] DriftService with all methods implemented
- [ ] PayrollService with Mode A and Mode B logic
- [ ] LockService with locking/unlocking logic
- [ ] ConfigService with URSSAF and overtime config
- [ ] All resolvers (thin, delegate to services)
- [ ] JWT + Roles guards
- [ ] Custom exceptions for all error cases
- [ ] Scheduled jobs (nightly + monthly)
- [ ] TypeORM migrations in correct order
- [ ] Seed migration for default configs

### Tests

- [ ] AnalyticsService unit tests (all scenarios)
- [ ] DriftService unit tests
- [ ] PayrollService unit tests (Mode A + Mode B)
- [ ] LockService unit tests
- [ ] ConfigService unit tests
- [ ] All E2E integration tests pass
- [ ] All acceptance test scenarios from spec pass
- [ ] Minimum 80% code coverage

### Quality

- [ ] TypeScript strict mode, zero `any` types
- [ ] No business logic in resolvers
- [ ] All locked-period checks throw correct exceptions
- [ ] Mode B charges always computed (never manually set)
- [ ] Drift always computed (never manually entered)
- [ ] Locked summaries never overwritten by recompute

### Documentation

- [ ] README with setup and run instructions
- [ ] Environment variables documented
- [ ] Migration run order documented

---

## Final Reminders

1. **Read the Workforce Planning Brick first** — open its codebase, understand its patterns, then start implementing. This is not optional.
2. **Never allow manual drift input** — drift is always `actualHours - plannedHours`
3. **Never allow manual overtime input** — always computed from threshold config
4. **Never allow changes to locked periods** — every mutation must check lock status first
5. **Mode B charges are always computed** — never accept employerCharges or employeeCharges as input
6. **Recompute never overwrites locked months**
7. **Shared Employee entity must be identical** to Workforce Planning and Time Clock bricks
8. **Scheduled jobs must use transactions** to ensure consistency
9. **All indexes defined** — (employeeId, date) and (employeeId, year, month) are critical for performance
