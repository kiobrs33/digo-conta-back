import { PartialType } from '@nestjs/swagger';
import { CreateMonthlyPayrollDto } from './create-monthly-payroll.dto';

export class UpdateMonthlyPayrollDto extends PartialType(CreateMonthlyPayrollDto) {}
