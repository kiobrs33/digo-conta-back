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

import { ExpenseService } from './expense.service';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';

@ApiTags('Expenses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Registrar gasto' })
  @ApiBody({ type: CreateExpenseDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateExpenseDto) {
    return this.expenseService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  @Get()
  @ApiOperation({ summary: 'Listar gastos (paginado o todos)' })
  findAll(@Query() query: ExpenseQueryDto) {
    return this.expenseService.findAll(query);
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener gasto por ID' })
  findOne(@Param('id') id: string) {
    return this.expenseService.findOne(+id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar gasto' })
  @ApiBody({ type: UpdateExpenseDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateExpenseDto,
  ) {
    return this.expenseService.update(+id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar gasto (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id') id: string) {
    return this.expenseService.remove(+id, user.id);
  }
}
