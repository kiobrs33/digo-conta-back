import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSalaryAdvanceDto } from './dto/create-salary-advance.dto';
import { UpdateSalaryAdvanceDto } from './dto/update-salary-advance.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';
import { SalaryAdvanceQueryDto } from './dto/salary-advance-query.dto';

@Injectable()
export class SalaryAdvanceService {
  private readonly logger = new Logger(SalaryAdvanceService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateSalaryAdvanceDto, userId: number) {
    this.logger.log(`Creando adelanto salarial | userId=${userId}`);

    try {
      return await this.prisma.salaryAdvance.create({
        data: {
          employeeId: dto.employeeId,
          amount: dto.amount,
          reason: dto.reason,
          createdById: userId,
        },
      });
    } catch (error) {
      this.logger.error('Error Prisma al crear adelanto', error.stack);
      handlePrismaError(error, 'adelanto salarial');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll({ page, limit, employeeId }: SalaryAdvanceQueryDto) {
    const where = {
      isDeleted: false,
      ...(employeeId && { employeeId }),
    };

    if (Number(limit) === 0) {
      const data = await this.prisma.salaryAdvance.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: true,
        },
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
      this.prisma.salaryAdvance.count({ where }),
      this.prisma.salaryAdvance.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: true,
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
    const advance = await this.prisma.salaryAdvance.findUnique({
      where: { id },
      include: {
        employee: true,
      },
    });

    if (!advance || advance.isDeleted) {
      throw new NotFoundException('Adelanto salarial no encontrado.');
    }

    return advance;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateSalaryAdvanceDto, userId: number) {
    await this.findOne(id);

    try {
      return await this.prisma.salaryAdvance.update({
        where: { id },
        data: {
          ...dto,
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al actualizar adelanto | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'adelanto salarial');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    await this.findOne(id);

    return this.prisma.salaryAdvance.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
