import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsDateString,
} from 'class-validator';
import { PensionSystem } from 'generated/prisma/enums';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'Juan' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Pérez' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '12345678' })
  @IsString()
  documentNumber: string;

  @ApiPropertyOptional({ example: 'BCP-123456' })
  @IsOptional()
  @IsString()
  salaryAccount?: string;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @IsDateString()
  hireDate?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  acceptsPlan?: boolean;

  @ApiProperty({ example: 1500 })
  @IsNumber()
  baseSalary: number;

  @ApiPropertyOptional({ example: '30' })
  @IsOptional()
  @IsString()
  payDay?: string;

  @ApiPropertyOptional({ example: 1400 })
  @IsOptional()
  @IsNumber()
  declaredSalary?: number;

  @ApiPropertyOptional({ enum: PensionSystem })
  @IsOptional()
  @IsEnum(PensionSystem)
  pensionSystem?: PensionSystem;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @IsNumber()
  healthInsurance?: number;
}
