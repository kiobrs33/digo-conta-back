import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CorporatePaymentQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    example: 0,
    description: 'Número de registros por página (0 para sin paginación)',
  })
  @Type(() => Number)
  @IsOptional()
  limit?: number = 0;

  @ApiPropertyOptional({
    example: '20547896321',
    description: 'Búsqueda por RUC, empresa u operación',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
