import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CorporatePaymentService } from './corporate-payment.service';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CreateCorporatePaymentDto } from './dto/create-corporate-payment.dto';
import { UpdateCorporatePaymentDto } from './dto/update-corporate-payment.dto';
import { CorporatePaymentQueryDto } from './dto/corporate-payment-query.dto';

@ApiTags('Corporate Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('corporate-payments')
export class CorporatePaymentController {
  constructor(
    private readonly corporatePaymentService: CorporatePaymentService,
  ) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Registrar pago corporativo' })
  @ApiBody({ type: CreateCorporatePaymentDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateCorporatePaymentDto) {
    return this.corporatePaymentService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  @Get()
  @ApiOperation({
    summary: 'Listar pagos corporativos (paginado o todos)',
  })
  findAll(@Query() query: CorporatePaymentQueryDto) {
    return this.corporatePaymentService.findAll(query);
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener pago corporativo por ID' })
  findOne(@Param('id') id: string) {
    return this.corporatePaymentService.findOne(+id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar pago corporativo' })
  @ApiBody({ type: UpdateCorporatePaymentDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateCorporatePaymentDto,
  ) {
    return this.corporatePaymentService.update(+id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar pago corporativo (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id') id: string) {
    return this.corporatePaymentService.remove(+id, user.id);
  }
}
