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

@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  //@Get()
  //async getAll() {
  //return await this.productoService.getAll();
  //}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.productoService.findAll(paginationQuery);
  }

  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.productoService.searchByName(search);
    return this.productoService.getAll();
  }

  @Get('alertas/stock-bajo')
  async getAlertasStockBajo() {
    return await this.productoService.getAlertasStockBajo();
  }

  @Post()
  async createProducto(@Body() body: CreateProducto) {
    return await this.productoService.create(body);
  }

  @Put('reducirStock')
  async reduceStock(@Body() body:ReduceStock[]) {
    return await this.productoService.reduceStock(body);
  }

  @Delete(':id')
  async deleteProducto(@Param('id') id: number) {
    return await this.productoService.delete(id);
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.productoService.getOne(id);
  }

  @Put(':id')
  async updateProducto(@Param('id') id: number, @Body() body: UpdateProducto) {
    return await this.productoService.update(id, body);
  }
}