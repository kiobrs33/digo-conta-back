import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CreateSessionDto } from './dto/create-session.dto';

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREAR SESIÓN
  // ======================================================
  async create(userId: number, dto: CreateSessionDto) {
    if (!userId) {
      throw new BadRequestException('UserId es requerido');
    }

    if (!dto.refreshToken) {
      throw new BadRequestException('Refresh token es requerido');
    }

    if (!dto.expiresAt || dto.expiresAt <= new Date()) {
      throw new BadRequestException('Fecha de expiración inválida');
    }

    const session = await this.prisma.session.findUnique({
      where: { refreshToken: dto.refreshToken },
      include: { user: true },
    });

    if (session) {
      throw new UnauthorizedException('La sesión ya existe');
    }

    return this.prisma.session.create({
      data: {
        userId,
        refreshToken: dto.refreshToken,
        expiresAt: dto.expiresAt,
        userAgent: dto.userAgent ?? 'unknown',
        ipAddress: dto.ipAddress ?? 'unknown',
      },
    });
  }

  // ======================================================
  // VALIDAR REFRESH TOKEN
  // ======================================================
  async validateRefreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token no proporcionado');
    }

    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException('Sesión no encontrada');
    }

    if (session.expiresAt <= new Date()) {
      // Limpieza automática
      await this.prisma.session.delete({
        where: { refreshToken },
      });
      throw new UnauthorizedException('Refresh token expirado');
    }

    return session;
  }

  // ======================================================
  // LISTAR SESIONES DEL USUARIO
  // ======================================================
  async findMySessions(user: AuthUser) {
    if (!user?.id) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    return this.prisma.session.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userAgent: true,
        ipAddress: true,
        createdAt: true,
        expiresAt: true,
      },
    });
  }

  // ======================================================
  // LOGOUT (UNA SESIÓN)
  // ======================================================
  async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token requerido');
    }

    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
    });

    if (!session) {
      throw new NotFoundException('Sesión no encontrada');
    }

    return this.prisma.session.delete({
      where: { refreshToken },
    });
  }

  // ======================================================
  // LOGOUT GLOBAL
  // ======================================================
  async logoutAll(user: AuthUser) {
    if (!user?.id) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    return this.prisma.session.deleteMany({
      where: { userId: user.id },
    });
  }
}
