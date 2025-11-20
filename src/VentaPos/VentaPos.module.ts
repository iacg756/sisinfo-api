import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VentaPos } from './entity/VentaPos.entity';
import { DetalleVentaPos } from 'src/DetalleVentaPos/entity/DetalleVentaPos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { VentaPosService } from './VentaPos.service';
import { VentaPosController } from './VentaPos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      VentaPos,
      DetalleVentaPos,
      Producto,
      Usuario,
    ]),
  ],
  providers: [VentaPosService],
  controllers: [VentaPosController],
})
export class VentaPosModule { }