import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LoginAuthDto {
  @ApiProperty({
    example: 'juanperez',
    description: 'Nombre de usuario o identificador del usuario',
  })
  @IsString()
  username: string;

  @ApiProperty({
    example: '12345678',
    description: 'Contraseña del usuario',
  })
  @IsString()
  password: string;
}
