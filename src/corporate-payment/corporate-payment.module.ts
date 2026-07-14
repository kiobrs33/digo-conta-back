import { Module } from '@nestjs/common';
import { CorporatePaymentService } from './corporate-payment.service';
import { CorporatePaymentController } from './corporate-payment.controller';

@Module({
  controllers: [CorporatePaymentController],
  providers: [CorporatePaymentService],
})
export class CorporatePaymentModule {}
