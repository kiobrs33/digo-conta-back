import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMonthlyPayrollDto } from './dto/create-monthly-payroll.dto';
import { UpdateMonthlyPayrollDto } from './dto/update-monthly-payroll.dto';
import { MonthlyPayrollQueryDto } from './dto/monthly-payroll-query.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';

@Injectable()
export class MonthlyPayrollService {
  private readonly logger = new Logger(MonthlyPayrollService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateMonthlyPayrollDto, userId: number) {
    this.logger.log(
      `Creando planilla mensual | employeeId=${dto.employeeId} month=${dto.month}`,
    );

    /**
     * Evitar duplicado por empleado + mes
     * (recomendado también como índice único en Prisma)
     */
    const exists = await this.prisma.monthlyPayroll.findFirst({
      where: {
        employeeId: dto.employeeId,
        month: dto.month,
        isDeleted: false,
      },
    });

    if (exists) {
      this.logger.warn(
        `Planilla duplicada | employeeId=${dto.employeeId} month=${dto.month}`,
      );
      throw new ConflictException(
        'Ya existe una planilla para este empleado en el mes indicado.',
      );
    }

    try {
      const payroll = await this.prisma.monthlyPayroll.create({
        data: {
          ...dto,
          createdById: userId,
        },
      });

      this.logger.log(`Planilla creada | id=${payroll.id}`);

      return payroll;
    } catch (error) {
      this.logger.error('Error Prisma al crear planilla mensual', error.stack);
      handlePrismaError(error, 'planilla mensual');
    }
  }

  // ======================================================
  // FIND ALL (PAGINADO / ALL)
  // ======================================================
  async findAll({ page, limit, search }: MonthlyPayrollQueryDto) {
    const where: any = {
      isDeleted: false,
      ...(search && {
        OR: [
          { month: { contains: search, mode: 'insensitive' as const } },
          {
            employee: {
              OR: [
                {
                  firstName: {
                    contains: search,
                    mode: 'insensitive' as const,
                  },
                },
                {
                  lastName: {
                    contains: search,
                    mode: 'insensitive' as const,
                  },
                },
              ],
            },
          },
        ],
      }),
    };

    // =========================
    // SIN PAGINACIÓN
    // =========================
    if (Number(limit) === 0) {
      const data = await this.prisma.monthlyPayroll.findMany({
        where,
        include: { employee: true },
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

    // =========================
    // CON PAGINACIÓN
    // =========================
    const safeLimit = Math.min(Number(limit) || 10, 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    const [total, data] = await Promise.all([
      this.prisma.monthlyPayroll.count({ where }),
      this.prisma.monthlyPayroll.findMany({
        where,
        skip,
        take: safeLimit,
        include: { employee: true },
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
    const payroll = await this.prisma.monthlyPayroll.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!payroll || payroll.isDeleted) {
      this.logger.warn(`Planilla no encontrada | id=${id}`);
      throw new NotFoundException('Planilla mensual no encontrada.');
    }

    return payroll;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateMonthlyPayrollDto, userId: number) {
    this.logger.log(`Actualizando planilla mensual | id=${id}`);

    await this.findOne(id);

    try {
      return await this.prisma.monthlyPayroll.update({
        where: { id },
        data: {
          ...dto,
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al actualizar planilla mensual | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'planilla mensual');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    this.logger.warn(`Eliminando planilla mensual | id=${id} userId=${userId}`);

    await this.findOne(id);

    try {
      return await this.prisma.monthlyPayroll.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al eliminar planilla mensual | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'planilla mensual');
    }
  }
}
