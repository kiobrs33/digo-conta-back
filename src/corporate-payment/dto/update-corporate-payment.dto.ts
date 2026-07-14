import { PartialType } from '@nestjs/swagger';
import { CreateCorporatePaymentDto } from './create-corporate-payment.dto';

export class UpdateCorporatePaymentDto extends PartialType(CreateCorporatePaymentDto) {}
