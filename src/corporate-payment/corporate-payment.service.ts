import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCorporatePaymentDto } from './dto/create-corporate-payment.dto';
import { UpdateCorporatePaymentDto } from './dto/update-corporate-payment.dto';
import { CorporatePaymentQueryDto } from './dto/corporate-payment-query.dto';
import { handlePrismaError } from 'src/prisma/helpers/prisma-error.handler';

@Injectable()
export class CorporatePaymentService {
  private readonly logger = new Logger(CorporatePaymentService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ======================================================
  // CREATE
  // ======================================================
  // async create(dto: CreateCorporatePaymentDto, userId: number) {
  //   try {
  //     return await this.prisma.corporatePayment.create({
  //       data: {
  //         ...dto,
  //         createdById: userId,
  //       },
  //       include: {
  //         client: true,
  //       },
  //     });
  //   } catch (error) {
  //     this.logger.error('Error al crear pago corporativo', error.stack);
  //     handlePrismaError(error, 'pago corporativo');
  //   }
  // }
  async create(dto: CreateCorporatePaymentDto, userId: number) {
    const {
      clientId,
      billingYear,
      billingMonth,
      subtotal,
      totalPaid,
      paymentMethod,
      operationNumber,
    } = dto;

    // 1️⃣ Validar doble pago mensual
    const existingPayment = await this.prisma.corporatePayment.findFirst({
      where: {
        clientId,
        billingYear,
        billingMonth,
        isDeleted: false,
      },
    });

    if (existingPayment) {
      throw new NotFoundException(
        'Ya existe un pago registrado para este cliente en ese periodo.',
      );
    }

    // 2️⃣ Validar montos
    if (totalPaid > subtotal) {
      throw new NotFoundException(
        'El monto pagado no puede ser mayor al subtotal.',
      );
    }

    // 3️⃣ Validar operación según método de pago
    if (paymentMethod !== 'CASH' && !operationNumber) {
      throw new NotFoundException(
        'El número de operación es obligatorio para este método de pago.',
      );
    }

    try {
      return await this.prisma.corporatePayment.create({
        data: {
          ...dto,
          paymentDate: new Date(dto.paymentDate),
          createdById: userId,
        },
        include: {
          client: true,
        },
      });
    } catch (error) {
      this.logger.error('Error al crear pago corporativo', error.stack);
      handlePrismaError(error, 'pago corporativo');
    }
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  async findAll({ page, limit, search }: CorporatePaymentQueryDto) {
    const where = {
      isDeleted: false,
      ...(search && {
        OR: [
          {
            operationNumber: {
              contains: search,
              mode: 'insensitive' as const,
            },
          },
          {
            client: {
              companyName: {
                contains: search,
                mode: 'insensitive' as const,
              },
            },
          },
          {
            client: {
              ruc: {
                contains: search,
              },
            },
          },
        ],
      }),
    };

    if (Number(limit) === 0) {
      const data = await this.prisma.corporatePayment.findMany({
        where,
        include: { client: true },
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
      this.prisma.corporatePayment.count({ where }),
      this.prisma.corporatePayment.findMany({
        where,
        skip,
        take: safeLimit,
        include: { client: true },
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
    const payment = await this.prisma.corporatePayment.findUnique({
      where: { id },
      include: { client: true },
    });

    if (!payment || payment.isDeleted) {
      throw new NotFoundException('Pago corporativo no encontrado.');
    }

    return payment;
  }

  // ======================================================
  // UPDATE
  // ======================================================
  // async update(id: number, dto: UpdateCorporatePaymentDto, userId: number) {
  //   await this.findOne(id);

  //   try {
  //     return await this.prisma.corporatePayment.update({
  //       where: { id },
  //       data: {
  //         ...dto,
  //         updatedById: userId,
  //       },
  //     });
  //   } catch (error) {
  //     this.logger.error(
  //       `Error al actualizar pago corporativo | id=${id}`,
  //       error.stack,
  //     );
  //     handlePrismaError(error, 'pago corporativo');
  //   }
  // }
  async update(id: number, dto: UpdateCorporatePaymentDto, userId: number) {
    const payment = await this.findOne(id);

    // ❌ Campos NO editables
    const forbiddenFields = [
      'billingYear',
      'billingMonth',
      'subtotal',
      'totalPaid',
      'monthlyFee',
      'clientId',
    ];

    for (const field of forbiddenFields) {
      if (field in dto) {
        throw new NotFoundException(
          `No está permitido modificar el campo "${field}". Anule el pago y registre uno nuevo.`,
        );
      }
    }

    try {
      return await this.prisma.corporatePayment.update({
        where: { id },
        data: {
          ...dto,
          updatedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error al actualizar pago corporativo | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'pago corporativo');
    }
  }

  // ======================================================
  // SOFT DELETE
  // ======================================================
  // async remove(id: number, userId: number) {
  //   await this.findOne(id);

  //   try {
  //     return await this.prisma.corporatePayment.update({
  //       where: { id },
  //       data: {
  //         isDeleted: true,
  //         deletedAt: new Date(),
  //         deletedById: userId,
  //       },
  //     });
  //   } catch (error) {
  //     this.logger.error(
  //       `Error al eliminar pago corporativo | id=${id}`,
  //       error.stack,
  //     );
  //     handlePrismaError(error, 'pago corporativo');
  //   }
  // }
  async remove(id: number, userId: number) {
    await this.findOne(id);

    try {
      return await this.prisma.corporatePayment.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedById: userId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Error al anular pago corporativo | id=${id}`,
        error.stack,
      );
      handlePrismaError(error, 'pago corporativo');
    }
  }
}
