import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevolucionController } from './devolucion.controller';
import { DevolucionService } from './devolucion.service';
import { Devolucion } from './entity/devolucion.entity';
import { Pedido } from 'src/pedido/entity/pedido.entity';
import { VentaPos } from 'src/VentaPos/entity/VentaPos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Detalle_Pedido } from 'src/detalle_pedido/entity/detalle_pedido.entity';
import { DetalleVentaPos } from 'src/DetalleVentaPos/entity/DetalleVentaPos.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Devolucion,
      Pedido,
      VentaPos,
      Producto,
      Detalle_Pedido,
      DetalleVentaPos,
    ]),
  ],
  controllers: [DevolucionController],
  providers: [DevolucionService],
  exports: [TypeOrmModule, DevolucionService],
})
export class DevolucionModule { }