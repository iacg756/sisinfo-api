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

  @Get('mi-carrito')
  @UseGuards(JwtAuthGuard)
  verMiCarrito(@Req() req) {
    const usuarioId = req.user.id;
    return this.carritoService.verMiCarrito(usuarioId);
  }

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.carritoService.findAll(paginationQuery);
  }

  // @Get(":id")
  // verCarrito(@Param("id") id:number){
  //     return this.carritoService.verMiCarrito(id);
  // }

  @Post()
  @UseGuards(JwtAuthGuard)
  agregarProducto(@Req() req, @Body() dto: AddProductoCarrito) {
    const usuarioId = req.user.id;
    return this.carritoService.agregarProducto(
      usuarioId,
      dto.productoId,
      dto.cantidad,
    );
  }

  @Put('item/:detalleId')
  @UseGuards(JwtAuthGuard)
  actualizarCantidad(
    @Req() req,
    @Param('detalleId', ParseIntPipe) detalleId: number,
    @Body() dto: UpdateProductoCarrito,
  ) {
    const usuarioId = req.user.id;
    return this.carritoService.actualizarCantidad(
      usuarioId,
      detalleId,
      dto.cantidad,
    );
  }

  @Delete('item/:detalleId')
  @UseGuards(JwtAuthGuard)
  quitarProducto(
    @Req() req,
    @Param('detalleId', ParseIntPipe) detalleId: number,
  ) {
    const usuarioId = req.user.id;
    return this.carritoService.quitarProducto(usuarioId, detalleId);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  vaciarCarrito(@Req() req) {
    const usuarioId = req.user.id;
    return this.carritoService.vaciarCarrito(usuarioId);
  }
}