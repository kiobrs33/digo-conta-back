import { Module } from '@nestjs/common';
import { MonthlyPayrollService } from './monthly-payroll.service';
import { MonthlyPayrollController } from './monthly-payroll.controller';

@Module({
  controllers: [MonthlyPayrollController],
  providers: [MonthlyPayrollService],
})
export class MonthlyPayrollModule {}
