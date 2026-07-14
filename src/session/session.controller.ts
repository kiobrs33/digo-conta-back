import { Body, Controller, Delete, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SessionService } from './session.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { LogoutSessionDto } from './dto/logout-session.dto';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';

@ApiTags('Sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  // ======================================================
  // CREAR SESIÓN (USO INTERNO)
  // ======================================================
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Crear sesión (uso interno)' })
  async create(@GetUser() user: AuthUser, @Body() dto: CreateSessionDto) {
    return this.sessionService.create(user.id, dto);
  }

  // ======================================================
  // LISTAR MIS SESIONES
  // ======================================================
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Listar sesiones activas del usuario' })
  async findMySessions(@GetUser() user: AuthUser) {
    return this.sessionService.findMySessions(user);
  }

  // ======================================================
  // LOGOUT (UNA SESIÓN)
  // ======================================================
  @Delete('logout')
  @ApiOperation({ summary: 'Cerrar una sesión usando refresh token' })
  async logout(@Body() dto: LogoutSessionDto) {
    const result = await this.sessionService.logout(dto.refreshToken);
    return {
      success: true,
      message: 'Sesión cerrada correctamente.',
      data: result,
    };
  }

  // ======================================================
  // LOGOUT GLOBAL
  // ======================================================
  @UseGuards(JwtAuthGuard)
  @Delete('logout-all')
  @ApiOperation({ summary: 'Cerrar todas las sesiones del usuario' })
  async logoutAll(@GetUser() user: AuthUser) {
    return this.sessionService.logoutAll(user);
  }
}
