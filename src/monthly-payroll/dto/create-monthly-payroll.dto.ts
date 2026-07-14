import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsNumber, Min } from 'class-validator';

export class CreateMonthlyPayrollDto {
  @ApiProperty({
    example: 1,
    description: 'ID del empleado',
  })
  @IsInt()
  employeeId: number;

  @ApiProperty({
    example: '2025-01-01',
    description: 'Mes de la planilla (YYYY-MM-DD)',
  })
  @IsString()
  month: string;

  @ApiProperty({
    example: 2500.0,
    description: 'Sueldo base del empleado',
  })
  @IsNumber()
  @Min(0)
  baseSalary: number;

  @ApiPropertyOptional({
    example: 300.0,
    description: 'Total de adelantos del mes',
  })
  @IsOptional()
  @IsNumber()
  totalAdvances?: number;

  @ApiPropertyOptional({
    example: 200.0,
    description: 'Bonificación adicional',
  })
  @IsOptional()
  @IsNumber()
  bonus?: number;

  @ApiPropertyOptional({
    example: 2500.0,
    description: 'Sueldo declarado en planilla',
  })
  @IsOptional()
  @IsNumber()
  declaredSalary?: number;

  @ApiPropertyOptional({
    example: 325.0,
    description: 'Descuento por sistema de pensiones (AFP/ONP)',
  })
  @IsOptional()
  @IsNumber()
  pensionDiscount?: number;

  @ApiPropertyOptional({
    example: 150.0,
    description: 'Descuento por seguro de salud',
  })
  @IsOptional()
  @IsNumber()
  healthInsurance?: number;

  @ApiProperty({
    example: 1925.0,
    description: 'Sueldo neto a pagar',
  })
  @IsNumber()
  netSalary: number;

  @ApiPropertyOptional({
    example: 0.0,
    description: 'Saldo pendiente si existiera',
  })
  @IsOptional()
  @IsNumber()
  remainingBalance?: number;
}
