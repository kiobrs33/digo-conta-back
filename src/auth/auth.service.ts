import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { AuthUser } from './interfaces/auth-user.interface';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  // ========================
  // REGISTER
  // ========================
  async register(dto: RegisterAuthDto, userAgent?: string, ip?: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (existingUser) {
      throw new ConflictException('El username ya está registrado.');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.create({
      data: {
        ...dto,
        password: hash,
      },
    });

    // Login automático
    return await this.login(
      { username: dto.username, password: dto.password },
      userAgent,
      ip,
    );
  }

  // ========================
  // LOGIN
  // ========================
  async login(dto: LoginAuthDto, userAgent?: string, ip?: string) {
    console.log("TODO", dto)
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) {
      throw new NotFoundException('El usuario no existe.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Contraseña incorrecta.');
    }

    const payload: AuthUser = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    const accessToken = this.jwt.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwt.sign(payload, { expiresIn: '7d' });

    await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent,
        ipAddress: ip,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  // ========================
  // REFRESH TOKEN
  // ========================
  async refresh(refreshToken: string) {
    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException();
    }

    let payload: AuthUser;
    try {
      payload = this.jwt.verify(refreshToken);
    } catch {
      throw new UnauthorizedException();
    }

    const newAccessToken = this.jwt.sign(
      {
        id: payload.id,
        username: payload.username,
        role: payload.role,
      },
      { expiresIn: '15m' },
    );

    return { accessToken: newAccessToken };
  }

  // ========================
  // LOGOUT
  // ========================
  async logout(refreshToken: string) {
    await this.prisma.session.deleteMany({
      where: { refreshToken },
    });
  }
}
