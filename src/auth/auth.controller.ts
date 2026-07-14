import { Body, Controller, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ========================
  // REGISTER
  // ========================
  @Post('register')
  @ApiOperation({
    summary: 'Registrar usuario',
    description: 'Registra un usuario y realiza login automático.',
  })
  @ApiBody({ type: RegisterAuthDto })
  @ApiResponse({
    status: 201,
    description: 'Usuario registrado y autenticado correctamente',
    example: {
      success: true,
      message: 'Usuario registrado correctamente.',
      data: {
        user: {
          id: 1,
          username: 'juanperez',
          firstName: 'Juan',
          lastName: 'Pérez',
          role: 'USER',
        },
        accessToken: 'jwt-access-token',
        refreshToken: 'jwt-refresh-token',
      },
    },
  })
  async register(@Body() dto: RegisterAuthDto, @Req() req: Request) {
    const result = await this.authService.register(
      dto,
      req.headers['user-agent'],
      req.ip,
    );

    return {
      success: true,
      message: 'Usuario registrado correctamente.',
      data: result,
    };
  }

  // ========================
  // LOGIN
  // ========================
  @Post('login')
  @ApiOperation({
    summary: 'Iniciar sesión',
    description: 'Autentica al usuario y genera tokens.',
  })
  @ApiBody({ type: LoginAuthDto })
  @ApiResponse({
    status: 200,
    description: 'Login exitoso',
    example: {
      success: true,
      message: 'Login exitoso.',
      data: {
        user: {
          id: 1,
          username: 'juanperez',
          role: 'USER',
        },
        accessToken: 'jwt-access-token',
        refreshToken: 'jwt-refresh-token',
      },
    },
  })
  async login(@Body() dto: LoginAuthDto, @Req() req: Request) {
    const result = await this.authService.login(
      dto,
      req.headers['user-agent'],
      req.ip,
    );

    return {
      success: true,
      message: 'Login exitoso.',
      data: result,
    };
  }

  // ========================
  // REFRESH TOKEN
  // ========================
  @Post('refresh')
  @ApiOperation({
    summary: 'Refrescar access token',
    description: 'Genera un nuevo access token usando el refresh token.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: {
          type: 'string',
          example: 'jwt-refresh-token',
        },
      },
      required: ['refreshToken'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Access token renovado',
    example: {
      success: true,
      message: 'Token actualizado correctamente.',
      data: {
        accessToken: 'new-jwt-access-token',
      },
    },
  })
  async refresh(@Body('refreshToken') refreshToken: string) {
    const result = await this.authService.refresh(refreshToken);

    return {
      success: true,
      message: 'Token actualizado correctamente.',
      data: result,
    };
  }

  // ========================
  // LOGOUT
  // ========================
  @Post('logout')
  @ApiOperation({
    summary: 'Cerrar sesión',
    description: 'Elimina la sesión asociada al refresh token.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: {
          type: 'string',
          example: 'jwt-refresh-token',
        },
      },
      required: ['refreshToken'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Logout exitoso',
    example: {
      success: true,
      message: 'Logout exitoso.',
    },
  })
  async logout(@Body('refreshToken') refreshToken: string) {
    await this.authService.logout(refreshToken);

    return {
      success: true,
      message: 'Logout exitoso.',
    };
  }
}
