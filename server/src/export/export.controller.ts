import { Controller, Get, Param, Res, Header } from '@nestjs/common';
import type { Response } from 'express';
import { ExportService } from './export.service';

@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('payroll/:year/:month')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=payroll-report.csv')
  async exportPayroll(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.exportService.generatePayrollCsv(parseInt(year), parseInt(month));
    res.send(csv);
  }
}
