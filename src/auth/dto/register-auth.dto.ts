import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  IsEnum,
} from 'class-validator';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export class RegisterAuthDto {
  @ApiProperty({
    example: 'Juan',
    description: 'Nombres del usuario',
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    example: 'Pérez',
    description: 'Apellidos del usuario',
  })
  @IsString()
  lastName: string;

  @ApiPropertyOptional({
    example: 'juan.perez@email.com',
    description: 'Correo electrónico del usuario (opcional)',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    example: 'juanperez',
    description: 'Nombre de usuario único',
  })
  @IsString()
  username: string;

  @ApiProperty({
    example: '12345678',
    description: 'Contraseña del usuario (mínimo 8 caracteres)',
    minLength: 8,
    writeOnly: true,
  })
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    enum: UserRole,
    example: UserRole.USER,
    description: 'Rol del usuario (por defecto USER)',
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
