import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsDateString,
  Matches,
} from 'class-validator';

export class CreateCorporateClientDto {
  @ApiProperty({ example: 'Empresa SAC' })
  @IsString()
  companyName: string;

  @ApiPropertyOptional({ example: '20547896321' })
  @Transform(({ value }) => (value === '' ? undefined : value)) // Convertir cadena vacía a undefined
  @IsOptional()
  @IsString()
  @Matches(/^\d{11}$/, {
    message: 'El RUC debe contener exactamente 11 dígitos numéricos',
  })
  ruc?: string;

  @ApiPropertyOptional({ example: 'Av. Principal 123' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Juan Pérez' })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional({ example: 'Miraflores' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({ example: '999888777' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Plan Empresarial' })
  @IsOptional()
  @IsString()
  planName?: string;

  // YYYY-MM-DD
  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsDateString()
  installationDate?: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  billingDay?: number;

  @ApiPropertyOptional({ example: 'Cliente corporativo importante' })
  @IsOptional()
  @IsString()
  notes?: string;
}
