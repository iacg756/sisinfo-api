import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { DevolucionService } from './devolucion.service';
import { CreateDevolucion } from './entity/dto/CreateDevolucion.dto';
import { UpdateDevolucion } from './entity/dto/UpdateDevolucion.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('devolucion')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DevolucionController {
  constructor(private readonly devolucionService: DevolucionService) {}

  @Roles(Role.ADMIN, Role.VENTAS, Role.ALMACEN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.devolucionService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.VENTAS, Role.ALMACEN)
  @Get(':id')
  async getOne(@Param('id',ParseIntPipe) id: number) {
    return await this.devolucionService.getOne(id);
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Post()
  async createDevolucion(@Body() body: CreateDevolucion) {
    return await this.devolucionService.create(body);
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Put(':id')
  async updateDevolucion(
    @Param('id',ParseIntPipe) id: number,
    @Body() body: UpdateDevolucion
  ) {
    return await this.devolucionService.update(id, body);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteDevolucion(@Param('id',ParseIntPipe) id: number) {
    return await this.devolucionService.delete(id);
  }
}