import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalificacionController } from './calificacion.controller';
import { CalificacionService } from './calificacion.service';
import { Calificacion } from './entity/calificacion.entity';
import { Pedido } from 'src/pedido/entity/pedido.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Calificacion, Pedido])],
  controllers: [CalificacionController],
  providers: [CalificacionService],
  exports: [TypeOrmModule],
})
export class CalificacionModule {}