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
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SalaryAdvanceService } from './salary-advance.service';
import { CreateSalaryAdvanceDto } from './dto/create-salary-advance.dto';
import { UpdateSalaryAdvanceDto } from './dto/update-salary-advance.dto';
import { SalaryAdvanceQueryDto } from './dto/salary-advance-query.dto';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';

@ApiTags('Salary Advances')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('salary-advances')
export class SalaryAdvanceController {
  constructor(private readonly salaryAdvanceService: SalaryAdvanceService) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Crear adelanto salarial' })
  @ApiBody({ type: CreateSalaryAdvanceDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateSalaryAdvanceDto) {
    return this.salaryAdvanceService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  @Get()
  @ApiOperation({ summary: 'Listar adelantos salariales' })
  findAll(@Query() query: SalaryAdvanceQueryDto) {
    return this.salaryAdvanceService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 0,
      employeeId: query.employeeId,
    });
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener adelanto salarial por ID' })
  findOne(@Param('id') id: string) {
    return this.salaryAdvanceService.findOne(+id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar adelanto salarial' })
  @ApiBody({ type: UpdateSalaryAdvanceDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateSalaryAdvanceDto,
  ) {
    return this.salaryAdvanceService.update(+id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar adelanto salarial (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id') id: string) {
    return this.salaryAdvanceService.remove(+id, user.id);
  }
}
