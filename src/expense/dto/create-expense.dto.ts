import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsPositive,
  IsString,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExpenseType, PaymentMethod } from 'generated/prisma/enums';

export class CreateExpenseDto {
  @ApiProperty({ example: 'Pago de internet' })
  @IsString()
  concept: string;

  @ApiProperty({ example: '2026-01-05' })
  @IsDateString()
  expenseDate: string;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ example: 120.5 })
  @Type(() => Number)
  @IsPositive()
  amount: number;

  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  requestedBy: string;

  @ApiProperty({ enum: ExpenseType, example: ExpenseType.FIXED })
  @IsEnum(ExpenseType)
  expenseType: ExpenseType;

  @ApiPropertyOptional({ example: 'Servicios' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 'Internet' })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiPropertyOptional({ example: 'Gerencia' })
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @ApiPropertyOptional({ example: 'https://s3.com/recibo.pdf' })
  @IsOptional()
  @IsString()
  receiptUrl?: string;
}
