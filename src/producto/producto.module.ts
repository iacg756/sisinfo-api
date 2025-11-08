import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductoController } from './producto.controller';
import {Producto} from './entity/producto.entity'
import { ProductoService } from './producto.service';
import { Categoria } from 'src/categoria/entity/categoria.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto, Categoria]),
  ],
  controllers: [ProductoController],
  providers: [ProductoService],
  exports: [TypeOrmModule]
})
export class ProductoModule {}