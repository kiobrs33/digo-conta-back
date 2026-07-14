// import {
//   Body,
//   Controller,
//   Get,
//   Param,
//   Post,
//   Put,
//   Delete,
//   UseGuards,
//   Query,
// } from '@nestjs/common';
// import {
//   ApiBearerAuth,
//   ApiBody,
//   ApiOperation,
//   ApiResponse,
//   ApiTags,
// } from '@nestjs/swagger';

// import { CorporateClientService } from './corporate-client.service';
// import { CreateCorporateClientDto } from './dto/create-corporate-client.dto';
// import { UpdateCorporateClientDto } from './dto/update-corporate-client.dto';
// import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
// import { GetUser } from 'src/auth/jwt/jwt.decorator';
// import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
// import { CorporateClientQueryDto } from './dto/corporate-client-query.dto';

// @ApiTags('Corporate Clients')
// @ApiBearerAuth()
// @UseGuards(JwtAuthGuard)
// @Controller('corporate-clients')
// export class CorporateClientController {
//   constructor(
//     private readonly corporateClientService: CorporateClientService,
//   ) {}

//   // ======================================================
//   // CREATE
//   // ======================================================
//   @Post()
//   @ApiOperation({ summary: 'Crear cliente corporativo' })
//   @ApiBody({ type: CreateCorporateClientDto })
//   @ApiResponse({ status: 201, description: 'Cliente creado correctamente' })
//   async create(
//     @GetUser() user: AuthUser,
//     @Body() dto: CreateCorporateClientDto,
//   ) {
//     const client = await this.corporateClientService.create(dto, user.id);

//     return {
//       success: true,
//       message: 'Cliente corporativo creado correctamente.',
//       data: client,
//     };
//   }

//   // ======================================================
//   // FIND ALL
//   // ======================================================
//   // @Get()
//   // @ApiOperation({ summary: 'Listar clientes corporativos' })
//   // async findAll() {
//   //   const clients = await this.corporateClientService.findAll();

//   //   return {
//   //     success: true,
//   //     message: 'Lista de clientes corporativos.',
//   //     data: clients,
//   //   };
//   // }

//   // ======================================================
//   // FIND ALL (PAGINADO + BÚSQUEDA + LIMIT=ALL)
//   // ======================================================
//   @Get()
//   @ApiOperation({
//     summary: 'Listar clientes corporativos (paginado o todos)',
//   })
//   async findAll(@Query() query: CorporateClientQueryDto) {
//     const result = await this.corporateClientService.findAll({
//       page: query.page ?? 1,
//       limit: query.limit ?? 0,
//       search: query.search,
//     });

//     return {
//       success: true,
//       message: 'Lista de clientes corporativos',
//       data: result.data,
//       meta: result.meta,
//     };
//   }

//   // ======================================================
//   // FIND ONE
//   // ======================================================
//   @Get(':id')
//   @ApiOperation({ summary: 'Obtener cliente corporativo por ID' })
//   async findOne(@Param('id') id: string) {
//     const client = await this.corporateClientService.findOne(+id);

//     return {
//       success: true,
//       message: 'Cliente corporativo obtenido correctamente.',
//       data: client,
//     };
//   }

//   // ======================================================
//   // UPDATE
//   // ======================================================
//   @Put(':id')
//   @ApiOperation({ summary: 'Actualizar cliente corporativo' })
//   @ApiBody({ type: UpdateCorporateClientDto })
//   async update(
//     @GetUser() user: AuthUser,
//     @Param('id') id: string,
//     @Body() dto: UpdateCorporateClientDto,
//   ) {
//     const client = await this.corporateClientService.update(+id, dto, user.id);

//     return {
//       success: true,
//       message: 'Cliente corporativo actualizado correctamente.',
//       data: client,
//     };
//   }

//   // ======================================================
//   // DELETE (SOFT)
//   // ======================================================
//   @Delete(':id')
//   @ApiOperation({ summary: 'Eliminar cliente corporativo (soft delete)' })
//   async remove(@GetUser() user: AuthUser, @Param('id') id: string) {
//     await this.corporateClientService.remove(+id, user.id);

//     return {
//       success: true,
//       message: 'Cliente corporativo eliminado correctamente.',
//     };
//   }
// }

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

import { CorporateClientService } from './corporate-client.service';
import { CreateCorporateClientDto } from './dto/create-corporate-client.dto';
import { UpdateCorporateClientDto } from './dto/update-corporate-client.dto';
import { JwtAuthGuard } from 'src/auth/jwt/jwt-auth.guard';
import { GetUser } from 'src/auth/jwt/jwt.decorator';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CorporateClientQueryDto } from './dto/corporate-client-query.dto';

@ApiTags('Corporate Clients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('corporate-clients')
export class CorporateClientController {
  constructor(
    private readonly corporateClientService: CorporateClientService,
  ) {}

  // ======================================================
  // CREATE
  // ======================================================
  @Post()
  @ApiOperation({ summary: 'Crear cliente corporativo' })
  @ApiBody({ type: CreateCorporateClientDto })
  create(@GetUser() user: AuthUser, @Body() dto: CreateCorporateClientDto) {
    return this.corporateClientService.create(dto, user.id);
  }

  // ======================================================
  // FIND ALL (PAGINADO / ALL)
  // ======================================================
  @Get()
  @ApiOperation({
    summary: 'Listar clientes corporativos (paginado o todos)',
  })
  findAll(@Query() query: CorporateClientQueryDto) {
    return this.corporateClientService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 0,
      search: query.search,
    });
  }

  // ======================================================
  // FIND ONE
  // ======================================================
  @Get(':id')
  @ApiOperation({ summary: 'Obtener cliente corporativo por ID' })
  findOne(@Param('id') id: string) {
    return this.corporateClientService.findOne(+id);
  }

  // ======================================================
  // UPDATE
  // ======================================================
  @Put(':id')
  @ApiOperation({ summary: 'Actualizar cliente corporativo' })
  @ApiBody({ type: UpdateCorporateClientDto })
  update(
    @GetUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateCorporateClientDto,
  ) {
    return this.corporateClientService.update(+id, dto, user.id);
  }

  // ======================================================
  // DELETE (SOFT)
  // ======================================================
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar cliente corporativo (soft delete)' })
  remove(@GetUser() user: AuthUser, @Param('id') id: string) {
    return this.corporateClientService.remove(+id, user.id);
  }
}
