import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lote } from './entity/lote.entity';
import { LoteService } from './lote.service';
import { LoteController } from './lote.controller';
import { Producto } from 'src/producto/entity/producto.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lote,Producto])
  ],
  controllers: [LoteController],
  providers: [LoteService],
  exports: [TypeOrmModule]
})
export class LoteModule {}

