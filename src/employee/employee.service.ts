import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';
import { EmployeeQueryDto } from './dto/employee-query.dto';

@Injectable()
export class EmployeeService {
  private readonly logger = new Logger(EmployeeService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  async create(dto: CreateEmployeeDto, userId: number) {
    this.logger.log(`Creando empleado | userId=${userId}`);

    const exists = await this.prisma.employee.findUnique({
      where: { documentNumber: dto.documentNumber },
    });

    if (exists) {
      throw new ConflictException('El documento ya está registrado.');
    }

    try {
      return await this.prisma.employee.create({
        data: {
          ...dto,
          hireDate: dto.hireDate ? new Date(dto.hireDate) : null,
          createdById: userId,
        },
      });
    } catch (error) {
      this.logger.error('Error Prisma al crear empleado', error.stack);
      handlePrismaError(error, 'empleado');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll({ page, limit, search }: EmployeeQueryDto) {
    const where = {
      isDeleted: false,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { documentNumber: { contains: search } },
        ],
      }),
    };

    if (Number(limit) === 0) {
      const data = await this.prisma.employee.findMany({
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
      this.prisma.employee.count({ where }),
      this.prisma.employee.findMany({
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
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee || employee.isDeleted) {
      throw new NotFoundException('Empleado no encontrado.');
    }

    return employee;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  async update(id: number, dto: UpdateEmployeeDto, userId: number) {
    const employee = await this.findOne(id);

    if (dto.documentNumber && dto.documentNumber !== employee.documentNumber) {
      const exists = await this.prisma.employee.findUnique({
        where: { documentNumber: dto.documentNumber },
      });

      if (exists) {
        throw new ConflictException('El documento ya está registrado.');
      }
    }

    try {
      return await this.prisma.employee.update({
        where: { id },
        data: {
          ...dto,
          hireDate: dto.hireDate ? new Date(dto.hireDate) : undefined,
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error Prisma al actualizar empleado | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'empleado');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  async remove(id: number, userId: number) {
    await this.findOne(id);

    return this.prisma.employee.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedById: userId,
      },
    });
  }
}
