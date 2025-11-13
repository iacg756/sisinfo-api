import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdenCompraController } from './orden_compra.controller';
import { OrdenCompraService } from './orden_compra.service';
import { Orden_Compra } from './entity/orden_compra.entity';
import { Detalle_Orden_Compra } from '../detalle_orden_compra/entity/detalle_orden_compra.entity';
import { Proveedor } from '../proveedor/entity/proveedor.entity';
import { Producto } from '../producto/entity/producto.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Orden_Compra,
      Detalle_Orden_Compra,
      Proveedor,
      Producto
    ]),
  ],
  controllers: [OrdenCompraController],
  providers: [OrdenCompraService],
  exports: [TypeOrmModule]
})
export class OrdenCompraModule {}