import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { CarritoCompraService } from './carrito_compra.service';
import { UpdateProductoCarrito } from './entity/dto/UpdateProductoCarrito.dto';
import { AddProductoCarrito } from './entity/dto/AddProductoCarrito.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';

@Controller('carrito')
export class CarritoCompraController {
  constructor(private readonly carritoService: CarritoCompraService) { }

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.carritoService.findAll(paginationQuery);
  }

  @Get('mi-carrito')
  @UseGuards(JwtAuthGuard)
  async getCarritoUsuario(@Req() req: Request & { user: any }) {
    const usuarioId = req.user.id;
    return await this.carritoService.getCarritoByUsuario(usuarioId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async addProductoToCarrito(
    @Req() req: Request & { user: any }, 
    @Body() dto: AddProductoCarrito
  ) {
    const usuarioId = req.user.id;
    return await this.carritoService.addProductoToCarrito(
      usuarioId,
      dto.productoId,
      dto.cantidad,
    );
  }

  @Put('item/:detalleId')
  @UseGuards(JwtAuthGuard)
  async updateCantidadProducto(
    @Req() req: Request & { user: any },
    @Param('detalleId', ParseIntPipe) detalleId: number,
    @Body() dto: UpdateProductoCarrito,
  ) {
    const usuarioId = req.user.id;
    return await this.carritoService.updateCantidadProducto(
      usuarioId,
      detalleId,
      dto.cantidad,
    );
  }

  @Delete('item/:detalleId')
  @UseGuards(JwtAuthGuard)
  async removeProducto(
    @Req() req: Request & { user: any },
    @Param('detalleId', ParseIntPipe) detalleId: number,
  ) {
    const usuarioId = req.user.id;
    return await this.carritoService.removeProducto(usuarioId, detalleId);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  async clearCarrito(@Req() req: Request & { user: any }) {
    const usuarioId = req.user.id;
    return await this.carritoService.clearCarrito(usuarioId);
  }
}