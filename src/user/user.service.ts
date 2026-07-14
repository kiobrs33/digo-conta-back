import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateUserDto, userId: number) {
    if (dto.email) {
      const exists = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (exists) {
        throw new ConflictException('El email ya está registrado.');
      }
    }

    const usernameExists = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (usernameExists) {
      throw new ConflictException('El username ya está registrado.');
    }

    try {
      const hashedPassword = await bcrypt.hash(dto.password, 10);

      return await this.prisma.user.create({
        data: {
          ...dto,
          password: hashedPassword,
          createdById: userId,
        },
      });
    } catch (error) {
      this.logger.error('Error al crear usuario', error.stack);
      handlePrismaError(error, 'usuario');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll({ page, limit, search }: UserQueryDto) {
    page = Number(page);
    limit = Number(limit);

    const where = {
      isDeleted: false,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { username: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    if (limit === 0) {
      const data = await this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        // select: { password: false },
      });

      return {
        data,
        meta: {
          total: data.length,
          page: 1,
          limit: 0,
          totalPages: 1,
        },
      };
    }

    const safeLimit = Math.min(limit || 10, 100);
    const safePage = Math.max(page || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    console.log(safeLimit, safePage, skip);

    const [total, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          username: true,
          email: true,
          role: true,
        },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user || user.isDeleted) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const { password, ...rest } = user;
    return rest;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateUserDto, userId: number) {
    await this.findOne(id);

    try {
      const data: any = {
        ...dto,
        updatedById: userId,
      };

      // 🔐 Si viene password, encriptar
      if (dto.password) {
        data.password = await bcrypt.hash(dto.password, 10);
      }

      return await this.prisma.user.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.logger.error(`Error al actualizar usuario | id=${id}`, error.stack);
      handlePrismaError(error, 'usuario');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    await this.findOne(id);

    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(`Error al eliminar usuario | id=${id}`, error.stack);
      handlePrismaError(error, 'usuario');
    }
  }
}
