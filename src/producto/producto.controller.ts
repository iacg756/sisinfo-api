import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
} from '@nestjs/common';
import { CreateProducto } from './entity/dtos/CreateProducto.dto';
import { ProductoService } from './producto.service';
import { UpdateProducto } from './entity/dtos/UpdateProducto.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { ReduceStock } from './entity/dtos/ReduceStock.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller('producto')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductoController {
  constructor(private readonly productoService: ProductoService) { }

  @Roles('admin', 'cliente','almacen','vendedor','ventas')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.productoService.findAll(paginationQuery);
  }

  @Roles('admin','almacen')
  @Post()
  async createProducto(@Body() body: CreateProducto) {
    return await this.productoService.create(body);
  }

  @Roles('admin','almacen')
  @Put('verificar-stock')
  async verificarStock() {
    return await this.productoService.verifyStock();
  }

  @Roles('admin','almacen')
  @Delete(':id')
  async deleteProducto(@Param('id') id: number) {
    return await this.productoService.delete(id);
  }

  @Roles('admin',"cliente",'almacen')
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.productoService.getOne(id);
  }

  @Roles('admin','almacen')
  @Put(':id')
  async updateProducto(@Param('id') id: number, @Body() body: UpdateProducto) {
    return await this.productoService.update(id, body);
  }
}