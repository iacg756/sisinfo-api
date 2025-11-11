import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Venta_POS } from './entity/venta_pos.entity';
import { Detalle_Venta_POS } from 'src/detalle_venta_pos/entity/detalle_venta_pos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { VentaPosService } from './venta_pos.service';
import { VentaPosController } from './venta_pos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Venta_POS,
      Detalle_Venta_POS,
      Producto,
      Usuario,
    ]),
  ],
  providers: [VentaPosService],
  controllers: [VentaPosController],
})
export class VentaPosModule {}