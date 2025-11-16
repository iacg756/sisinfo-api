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

@Controller('ordencompra')
export class OrdenCompraController {
  constructor(private readonly ordenCompraService: OrdenCompraService) {}

  @Post()
  async createOrdenCompra(@Body() body: CreateOrdenCompra) {
    return await this.ordenCompraService.createOrdenCompra(body);
  }

  @Delete(':id')
  async deleteOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.deleteOrdenCompra(id);
  }

  @Get(':id')
  async getOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.getOrdenCompra(id);
  }

  @Put(':id')
  async updateEstadoOrdenCompra(@Param('id') id: number) {
    return await this.ordenCompraService.updateOrdenCompraRecibido(id);
  }

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.ordenCompraService.findAll(paginationQuery);
  }
}
