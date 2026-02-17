import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';
import { PayrollEntry } from '../payroll/entities/payroll-entry.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PayrollEntry])],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}
