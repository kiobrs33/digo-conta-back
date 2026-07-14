import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCorporateClientDto } from './dto/create-corporate-client.dto';
import { UpdateCorporateClientDto } from './dto/update-corporate-client.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';
import { CorporateClientQueryDto } from './dto/corporate-client-query.dto';

@Injectable()
export class CorporateClientService {
  private readonly logger = new Logger(CorporateClientService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateCorporateClientDto, userId: number) {
    this.logger.log(`Creando cliente corporativo | userId=${userId}`);

    console.log('USER', dto, userId);

    if (dto.ruc) {
      const exists = await this.prisma.corporateClient.findUnique({
        where: { ruc: dto.ruc },
      });

      if (exists) {
        this.logger.warn(`RUC duplicado: ${dto.ruc}`);
        throw new ConflictException('El RUC ya está registrado.');
      }
    }

    try {
      const client = await this.prisma.corporateClient.create({
        data: {
          ...dto,
          installationDate: dto.installationDate
            ? new Date(dto.installationDate)
            : null,
          createdById: userId,
        },
      });

      this.logger.log(`Cliente creado | id=${client.id}`);

      return client;
    } catch (error) {
      this.logger.error('Error Prisma al crear cliente', error.stack);
      handlePrismaError(error, 'cliente corporativo');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll({ page, limit, search }: CorporateClientQueryDto) {
    const where = {
      isDeleted: false,
      ...(search && {
        OR: [
          { companyName: { contains: search, mode: 'insensitive' as const } },
          { ruc: { contains: search } },
          { phone: { contains: search } },
        ],
      }),
    };

    if (Number(limit) === 0) {
      const data = await this.prisma.corporateClient.findMany({
        where,
        orderBy: { createdAt: 'desc' },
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

    const safeLimit = Math.min(Number(limit) || 10, 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    const [total, data] = await Promise.all([
      this.prisma.corporateClient.count({ where }),
      this.prisma.corporateClient.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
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
    const client = await this.prisma.corporateClient.findUnique({
      where: { id },
    });

    if (!client || client.isDeleted) {
      this.logger.warn(`Cliente no encontrado | id=${id}`);
      throw new NotFoundException('Cliente corporativo no encontrado.');
    }

    return client;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateCorporateClientDto, userId: number) {
    this.logger.log(`Actualizando cliente | id=${id}`);

    const client = await this.findOne(id);

    if (dto.ruc && dto.ruc !== client.ruc) {
      const exists = await this.prisma.corporateClient.findUnique({
        where: { ruc: dto.ruc },
      });

      if (exists) {
        throw new ConflictException('El RUC ya está registrado.');
      }
    }

    try {
      return await this.prisma.corporateClient.update({
        where: { id },
        data: {
          ...dto,
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al actualizar cliente | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'cliente corporativo');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    this.logger.warn(`Eliminando cliente | id=${id} userId=${userId}`);

    await this.findOne(id);

    try {
      return await this.prisma.corporateClient.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al eliminar cliente | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'cliente corporativo');
    }
  }
}
