import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { SessionModule } from './session/session.module';
import { UserModule } from './user/user.module';
import { CorporateClientModule } from './corporate-client/corporate-client.module';
import { CorporatePaymentModule } from './corporate-payment/corporate-payment.module';
import { ExpenseModule } from './expense/expense.module';
import { EmployeeModule } from './employee/employee.module';
import { SalaryAdvanceModule } from './salary-advance/salary-advance.module';
import { MonthlyPayrollModule } from './monthly-payroll/monthly-payroll.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // TODO: Hace disponible ConfigService en toda la app - Variables de entorno
      envFilePath: '.env', // Toma tu archivo .env
    }),
    PrismaModule,
    AuthModule,
    SessionModule,
    UserModule,
    CorporateClientModule,
    CorporatePaymentModule,
    ExpenseModule,
    EmployeeModule,
    SalaryAdvanceModule,
    MonthlyPayrollModule,
  ],
  controllers: [AppController],
  providers: [
    // TODO: Logging interceptor global
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    AppService,
  ],
})
export class AppModule {}
