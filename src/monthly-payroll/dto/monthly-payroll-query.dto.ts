import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class MonthlyPayrollQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Número de registros por página (0 para sin paginación)',
  })
  @Type(() => Number)
  @IsOptional()
  limit?: number = 0;

  @ApiPropertyOptional({
    example: '2025-01',
    description: 'Buscar por mes o nombre del empleado',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
