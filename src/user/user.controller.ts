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

import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Crear usuario' })
  @ApiBody({ type: CreateUserDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateUserDto) {
    return this.userService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL
  // ======================================================
  @Get()
  @ApiOperation({ summary: 'Listar usuarios (paginado o todos)' })
  findAll(@Query() query: UserQueryDto) {
    return this.userService.findAll(query);
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  @ApiBody({ type: UpdateUserDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.userService.update(+id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar usuario (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id') id: string) {
    return this.userService.remove(+id, user.id);
  }
}
