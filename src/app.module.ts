import { Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './authentication/auth.module';
import { ConfigModule } from '@nestjs/config';
import { Usuario } from './usuario/entity/usuario.entity';
import { Detalle_Pedido } from './detalle_pedido/entity/detalle_pedido.entity';
import { DetalleVentaPos } from './DetalleVentaPos/entity/DetalleVentaPos.entity';
import { Detalle_Orden_Compra } from './detalle_orden_compra/entity/detalle_orden_compra.entity';
import { Suministro_Producto } from './suministro_producto/entity/suministro_producto.entity';
import { Orden_Compra } from './orden_compra/entity/orden_compra.entity';
import { VentaPos } from './VentaPos/entity/VentaPos.entity';
import { Pedido } from './pedido/entity/pedido.entity';
import { Carrito_Compra } from './carrito_compra/entity/carrito_compra.entity';
import { Detalle_Carrito } from './detalle_carrito/entity/detalle_carrito.entity';
import { Devolucion } from './devolucion/entity/devolucion.entity';
import { Lote } from './lote/entity/lote.entity';
import { Producto } from './producto/entity/producto.entity';
import { Cupon_Descuento } from './cupon_descuento/entity/cupon_descuento.entity';
import { Zona_Geografica } from './zona_geografica/entity/zona_geografica.entity';
import { Proveedor } from './proveedor/entity/proveedor.entity';
import { Categoria } from './categoria/entity/categoria.entity';
import { Rol } from './rol/entity/rol.entity';
import { Mensaje } from './soporte/entity/mensaje.entity';
import { SalaChat } from './soporte/entity/sala_chat.entity';
import { Calificacion } from './calificacion/entity/calificacion.entity';
import { CategoriaModule } from './categoria/categoria.module';
import { RolModule } from './rol/rol.module';
import { LoteModule } from './lote/lote.module';
import { VentaPosModule } from './VentaPos/VentaPos.module';
import { CuponDescuentoModule } from './cupon_descuento/cupondescuento.module';
import { ProveedorModule } from './proveedor/proveedor.module';
import { OrdenCompraModule } from './orden_compra/orden_compra.module';
import { AlertaModule } from './alerta/alerta.module';
import { ProductoModule } from './producto/producto.module';
import { SoporteModule } from './soporte/soporte.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PedidoModule } from './pedido/pedido.module';
import { ZonaGeograficaModule } from './zona_geografica/zona_geografica.module';
import { CloudinaryModule } from './common/cloudinary/cloudinary.module';
import { DevolucionModule } from './devolucion/devolucion.module';
import { CalificacionModule } from './calificacion/calificacion.module';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: 100,
        },
      ],
    }),
    ConfigModule.forRoot({
      envFilePath: '.development.env',
      isGlobal: true
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true,
      synchronize: true,
      logging: true,
      entities: [
        Usuario,
        Rol,
        Categoria,
        Proveedor,
        Zona_Geografica,
        Cupon_Descuento,
        Producto,
        Lote,
        Carrito_Compra,
        Orden_Compra,
        VentaPos,
        Pedido,
        Devolucion,
        Suministro_Producto,
        Detalle_Carrito,
        Detalle_Orden_Compra,
        DetalleVentaPos,
        Detalle_Pedido,
        Calificacion,
        Pedido,
        Mensaje,
        SalaChat,
      ],
    }),
    AuthModule,
    LoteModule,
    CategoriaModule,
    RolModule,
    ProductoModule,
    VentaPosModule,
    LoteModule,
    ProveedorModule,
    OrdenCompraModule,
    AlertaModule,
    CuponDescuentoModule,
    ProveedorModule,
    PedidoModule,
    ZonaGeograficaModule,
    CloudinaryModule,
    DevolucionModule,
    PedidoModule,
    CalificacionModule,
    SoporteModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
