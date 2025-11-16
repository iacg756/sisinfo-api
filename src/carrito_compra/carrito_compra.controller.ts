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

@Controller('carrito') 
export class CarritoCompraController {
  constructor(private readonly carritoService: CarritoCompraService) {}

  //@Get()
  //verMiCarrito(@Req() req) {
    //const usuarioId = req.user.id;
    //return this.carritoService.verMiCarrito(usuarioId);
  //}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.carritoService.findAll(paginationQuery);
  }
  
@Get(":id")
verCarrito(@Param("id") id:number){
    return this.carritoService.verMiCarrito(id);
}

@Post(':id')
agregarProducto(@Req() req,@Param("id") id:number, @Body() dto: AddProductoCarrito) {
    //const usuarioId = req.user.id;
    return this.carritoService.agregarProducto(
      id,
      dto.productoId,
      dto.cantidad,
    );
  }

@Put('item/:id/:detalleId')
  actualizarCantidad(
    //@Req() req,
    @Param("id") id:number,
    @Param('detalleId', ParseIntPipe) detalleId: number,
    @Body() dto: UpdateProductoCarrito,
  ) {
    //const usuarioId = req.user.id;
    return this.carritoService.actualizarCantidad(
      id,
      detalleId,
      dto.cantidad,
    );
  }

  @Delete('item/:id/:detalleId')
  quitarProducto(
    //@Req() req,
    @Param("id") id:number,
    @Param('detalleId', ParseIntPipe) detalleId: number,
  ) {
    //const usuarioId = req.user.id;
    return this.carritoService.quitarProducto(id, detalleId);
  }

  @Delete('/:id')
  vaciarCarrito(//@Req() req
    @Param("id") id:number,
    ) {
    //const usuarioId = req.user.id;
    return this.carritoService.vaciarCarrito(id);
  }
}