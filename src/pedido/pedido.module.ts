import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidoController } from './pedido.controller';
import { PedidoService } from './pedido.service';
import { Pedido } from './entity/pedido.entity';
import { Detalle_Pedido } from 'src/detalle_pedido/entity/detalle_pedido.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Zona_Geografica } from 'src/zona_geografica/entity/zona_geografica.entity';
import { Carrito_Compra } from 'src/carrito_compra/entity/carrito_compra.entity';
import { CuponDescuentoService } from 'src/cupon_descuento/cupondescuento.service';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
import { CuponDescuentoModule } from 'src/cupon_descuento/cupondescuento.module';
import { CarritoCompraModule } from 'src/carrito_compra/carrito_compra.module';

import { DevolucionModule } from 'src/devolucion/devolucion.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Pedido, Detalle_Pedido, Producto, Usuario, Zona_Geografica, Carrito_Compra]),
        CuponDescuentoModule,
        CarritoCompraModule,
        DevolucionModule,
    ],
    controllers: [PedidoController],
    providers: [PedidoService],
    exports: [TypeOrmModule],
})
export class PedidoModule { }
