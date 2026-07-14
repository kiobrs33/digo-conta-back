import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({
    description: 'Refresh token generado al iniciar sesión',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  refreshToken: string;

  @ApiProperty({
    description: 'Fecha de expiración del refresh token',
    example: '2026-01-15T23:59:59.000Z',
  })
  @IsDateString()
  expiresAt: Date;

  @ApiPropertyOptional({
    description: 'User-Agent del dispositivo o navegador',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiPropertyOptional({
    description: 'Dirección IP del cliente',
    example: '190.12.45.33',
  })
  @IsOptional()
  @IsString()
  ipAddress?: string;
}
