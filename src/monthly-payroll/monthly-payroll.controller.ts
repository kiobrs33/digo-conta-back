import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { MonthlyPayrollService } from './monthly-payroll.service';
import { CreateMonthlyPayrollDto } from './dto/create-monthly-payroll.dto';
import { UpdateMonthlyPayrollDto } from './dto/update-monthly-payroll.dto';
import { MonthlyPayrollQueryDto } from './dto/monthly-payroll-query.dto';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';

@ApiTags('Monthly Payroll')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('monthly-payroll')
export class MonthlyPayrollController {
  constructor(private readonly monthlyPayrollService: MonthlyPayrollService) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Crear planilla mensual' })
  @ApiBody({ type: CreateMonthlyPayrollDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateMonthlyPayrollDto) {
    return this.monthlyPayrollService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL (PAGINADO / ALL)
  // ======================================================
  @Get()
  @ApiOperation({
    summary: 'Listar planillas mensuales (paginado o todos)',
  })
  findAll(@Query() query: MonthlyPayrollQueryDto) {
    return this.monthlyPayrollService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 0,
      search: query.search,
    });
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener planilla mensual por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.monthlyPayrollService.findOne(id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar planilla mensual' })
  @ApiBody({ type: UpdateMonthlyPayrollDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMonthlyPayrollDto,
  ) {
    return this.monthlyPayrollService.update(id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar planilla mensual (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.monthlyPayrollService.remove(id, user.id);
  }
}
