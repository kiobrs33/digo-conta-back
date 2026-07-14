// import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// import { PrismaPg } from '@prisma/adapter-pg';
// import { PrismaClient } from 'generated/prisma/client';

// // TODO: PrismaPg adapter para PostgreSQL
// @Injectable()
// export class PrismaService
//   extends PrismaClient
//   implements OnModuleInit, OnModuleDestroy
// {
//   constructor() {
//     const adapter = new PrismaPg({
//       connectionString: process.env.DATABASE_URL as string,
//     });
//     super({ adapter });
//   }

//   async onModuleInit() {
//     await this.$connect();
//   }

//   async onModuleDestroy() {
//     await this.$disconnect();
//   }
// }

import {
  Injectable,
  OnModuleInit,
  Logger,
  BeforeApplicationShutdown,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';

// TODO: PrismaPg adapter para PostgreSQL
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, BeforeApplicationShutdown
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
    });

    super({ adapter });
  }

  async onModuleInit() {
    try {
      await this.$connect();

      // 🔥 FORZAR conexión real
      await this.$queryRawUnsafe('SELECT 1');

      this.logger.log('✅ PostgreSQL disponible y operativo');
    } catch (error) {
      this.logger.error(
        '❌ PostgreSQL NO disponible al iniciar la APP',
        error instanceof Error ? error.message : '',
      );
    }
  }

  async beforeApplicationShutdown(signal: string) {
    this.logger.warn(`🛑 Cerrando app por señal: ${signal}`);
    await this.$disconnect();
    this.logger.log('🔌 PostgreSQL desconectado');
  }
}
