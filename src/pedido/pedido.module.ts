import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pedido } from './entity/pedido.entity'; 
import { PedidoController } from './pedido.controller';
import { PedidoService } from './pedido.service';
import { CuponDescuentoModule } from '../cupon_descuento/cupondescuento.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([Pedido]),CuponDescuentoModule
  ],
  controllers: [PedidoController],
  providers: [PedidoService],
  exports: [TypeOrmModule]
})
export class pedidoModule {}