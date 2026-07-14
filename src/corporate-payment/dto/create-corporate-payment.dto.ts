// import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
// import {
//   IsEnum,
//   IsInt,
//   IsOptional,
//   IsPositive,
//   IsString,
// } from 'class-validator';
// import { Type } from 'class-transformer';
// import { PaymentMethod, ReceiptType } from 'generated/prisma/enums';

// export class CreateCorporatePaymentDto {
//   @ApiProperty({ example: 1 })
//   @Type(() => Number)
//   @IsInt()
//   clientId: number;

//   @ApiProperty({ example: 150.0 })
//   @Type(() => Number)
//   @IsPositive()
//   monthlyFee: number;

//   @ApiProperty({ example: 150.0 })
//   @Type(() => Number)
//   @IsPositive()
//   subtotal: number;

//   @ApiPropertyOptional({ example: 50.0 })
//   @Type(() => Number)
//   @IsOptional()
//   rentAmount?: number;

//   @ApiPropertyOptional({ example: 10.0 })
//   @Type(() => Number)
//   @IsOptional()
//   discount?: number;

//   @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.YAPE })
//   @IsEnum(PaymentMethod)
//   paymentMethod: PaymentMethod;

//   @ApiPropertyOptional({ example: 'OP-123456' })
//   @IsOptional()
//   @IsString()
//   operationNumber?: string;

//   @ApiProperty({ example: 140.0 })
//   @Type(() => Number)
//   @IsPositive()
//   totalPaid: number;

//   @ApiPropertyOptional({ enum: ReceiptType, example: ReceiptType.NONE })
//   @IsOptional()
//   @IsEnum(ReceiptType)
//   receiptType?: ReceiptType;
// }

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod, ReceiptType } from 'generated/prisma/enums';

export class CreateCorporatePaymentDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  clientId: number;

  // =========================
  // FECHAS CONTABLES
  // =========================

  @ApiProperty({ example: '2025-01-25' })
  @IsDateString()
  paymentDate: string;

  @ApiProperty({ example: 2025 })
  @Type(() => Number)
  @IsInt()
  billingYear: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  billingMonth: number;

  // =========================
  // MONTOS
  // =========================

  @ApiProperty({ example: 150.0 })
  @Type(() => Number)
  @IsPositive()
  monthlyFee: number;

  @ApiPropertyOptional({ example: 50.0 })
  @Type(() => Number)
  @IsOptional()
  @IsPositive()
  rentAmount?: number;

  @ApiPropertyOptional({ example: 10.0 })
  @Type(() => Number)
  @IsOptional()
  @IsPositive()
  discount?: number;

  @ApiProperty({ example: 190.0 })
  @Type(() => Number)
  @IsPositive()
  subtotal: number;

  @ApiProperty({ example: 190.0 })
  @Type(() => Number)
  @IsPositive()
  totalPaid: number;

  // =========================
  // PAGO
  // =========================

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.YAPE })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ example: 'OP-123456' })
  @IsOptional()
  @IsString()
  operationNumber?: string;

  // =========================
  // COMPROBANTE
  // =========================

  @ApiPropertyOptional({ enum: ReceiptType, example: ReceiptType.NONE })
  @IsOptional()
  @IsEnum(ReceiptType)
  receiptType?: ReceiptType;
}
