import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Carrito_Compra } from './entity/carrito_compra.entity';
import { Detalle_Carrito } from '../detalle_carrito/entity/detalle_carrito.entity';
import { Producto } from '../producto/entity/producto.entity';
import { CarritoCompraController } from './carrito_compra.controller';
import { CarritoCompraService } from './carrito_compra.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Carrito_Compra, 
      Detalle_Carrito, 
      Producto, 
    ]),
  ],
  controllers: [CarritoCompraController],
  providers: [CarritoCompraService],
  exports: [CarritoCompraService, TypeOrmModule], 
})
export class CarritoCompraModule {}