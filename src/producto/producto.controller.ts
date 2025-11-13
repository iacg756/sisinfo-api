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

@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @Get()
  findAll(@Query() paginationQuery: PaginationQueryDto) {
    return this.productoService.findAllPaginated(paginationQuery);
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