import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';

@Injectable()
export class ExpenseService {
  private readonly logger = new Logger(ExpenseService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateExpenseDto, userId: number) {
    try {
      return await this.prisma.expense.create({
        data: {
          ...dto,
          expenseDate: new Date(dto.expenseDate),
          createdById: userId,
        },
      });
    } catch (error) {
      this.logger.error('Error al crear gasto', error.stack);
      handlePrismaError(error, 'gasto');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll(query: ExpenseQueryDto) {
    const {
      page,
      limit,
      search,
      expenseType,
      paymentMethod,
      fromDate,
      toDate,
    } = query;

    const where: any = {
      isDeleted: false,
      ...(search && {
        OR: [
          { concept: { contains: search, mode: 'insensitive' as const } },
          { category: { contains: search, mode: 'insensitive' as const } },
          { subcategory: { contains: search, mode: 'insensitive' as const } },
          { requestedBy: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(expenseType && { expenseType }),
      ...(paymentMethod && { paymentMethod }),
      ...(fromDate &&
        toDate && {
          expenseDate: {
            gte: new Date(fromDate),
            lte: new Date(toDate),
          },
        }),
    };

    if (Number(limit) === 0) {
      const data = await this.prisma.expense.findMany({
        where,
        orderBy: { expenseDate: 'desc' },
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
      this.prisma.expense.count({ where }),
      this.prisma.expense.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { expenseDate: 'desc' },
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
    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense || expense.isDeleted) {
      throw new NotFoundException('Gasto no encontrado.');
    }

    return expense;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateExpenseDto, userId: number) {
    await this.findOne(id);

    try {
      return await this.prisma.expense.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.expenseDate && { expenseDate: new Date(dto.expenseDate) }),
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(`Error al actualizar gasto | id=${id}`, error.stack);
      handlePrismaError(error, 'gasto');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    await this.findOne(id);

    try {
      return await this.prisma.expense.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(`Error al eliminar gasto | id=${id}`, error.stack);
      handlePrismaError(error, 'gasto');
    }
  }
}
