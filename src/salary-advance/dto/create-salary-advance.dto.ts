import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSalaryAdvanceDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  employeeId: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({ example: 'Adelanto por emergencia' })
  @IsOptional()
  @IsString()
  reason?: string;
}
