import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CuponDescuentoController } from './cupondescuento.controller';
import { CuponDescuentoService } from './cupondescuento.service';
import { Cupon_Descuento } from './entity/cupon_descuento.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([Cupon_Descuento]),
  ],
  controllers: [CuponDescuentoController],
  providers: [CuponDescuentoService],
  exports: [CuponDescuentoService]
})
export class CuponDescuentoModule {}