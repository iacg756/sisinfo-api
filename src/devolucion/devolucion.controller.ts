import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';
import { DevolucionService } from './devolucion.service';
import { CreateDevolucion } from './entity/dto/CreateDevolucion.dto';
import { UpdateDevolucion } from './entity/dto/UpdateDevolucion.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from 'src/authentication/jwt-auth.guard';
import { RolesGuard } from 'src/authentication/roles.guard';
import { Roles } from 'src/authentication/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('devolucion')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DevolucionController {
  constructor(private readonly devolucionService: DevolucionService) {}

  @Roles(Role.ADMIN,Role.ALMACEN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.devolucionService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN,Role.ALMACEN)
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.devolucionService.getOne(id);
  }

  @Roles(Role.ADMIN,Role.ALMACEN)
  @Post()
  async createDevolucion(@Body() body: CreateDevolucion) {
    return await this.devolucionService.create(body);
  }

  @Roles(Role.ADMIN,Role.ALMACEN)
  @Put(':id')
  async updateDevolucion(
    @Param('id') id: number,
    @Body() body: UpdateDevolucion,
  ) {
    return await this.devolucionService.update(id, body);
  }

  @Roles(Role.ADMIN,Role.ALMACEN)
  @Delete(':id')
  async deleteDevolucion(@Param('id') id: number) {
    return await this.devolucionService.delete(id);
  }
}