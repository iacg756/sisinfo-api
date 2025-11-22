import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Put,
} from '@nestjs/common';
import { OrdenCompraService } from './orden_compra.service';
import { CreateOrdenCompra } from './entity/dtos/CreateOrdenCompra.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller('ordencompra')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdenCompraController {
  constructor(private readonly ordenCompraService: OrdenCompraService) {}

  @Roles('admin')
  @Post()
  async createOrdenCompra(@Body() body: CreateOrdenCompra) {
    return await this.ordenCompraService.create(body);
  }

  @Roles('admin')
  @Delete(':id')
  async deleteOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.delete(id);
  }

  @Roles('admin')
  @Get(':id')
  async getOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.getOrdenCompra(id);
  }

  @Roles('admin')
  @Put(':id')
  async updateEstadoOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.updateOrdenCompraRecibido(id);
  }

  @Roles('admin')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.ordenCompraService.findAll(paginationQuery);
  }
}
