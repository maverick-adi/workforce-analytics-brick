import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';

import { EmployeeModule } from './employee/employee.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { DriftModule } from './drift/drift.module';
import { PayrollModule } from './payroll/payroll.module';
import { LockModule } from './lock/lock.module';
import { ConfigModule as AppConfigModule } from './config/config.module';
import { ExportModule } from './export/export.module';

import { DateScalar } from './common/scalars/date.scalar';
import { DateTimeScalar } from './common/scalars/datetime.scalar';

@Module({
  imports: [
    // Load environment variables
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    
    // GraphQL Configuration
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
        sortSchema: true,
        playground: configService.get<string>('GRAPHQL_PLAYGROUND') === 'true',
        introspection: true,
        context: ({ req }: { req: any }) => ({ req }),
      }),
      inject: [ConfigService],
    }),

    // TypeORM Configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: configService.get<any>('DB_TYPE', 'sqlite'),
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE', 'database.sqlite'),
        entities: [join(__dirname, '**', '*.entity{.ts,.js}')],
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        logging: configService.get<string>('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),

    // Feature Modules
    EmployeeModule,
    AnalyticsModule,
    DriftModule,
    PayrollModule,
    LockModule,
    AppConfigModule,
    ExportModule,
  ],
  providers: [DateScalar, DateTimeScalar],
})
export class AppModule {}
