import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaController } from './categoria.controller';
import {Categoria} from './entity/categoria.entity'
import { CategoriaService } from './categoria.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([Categoria]),
  ],
  controllers: [CategoriaController],
  providers: [CategoriaService],
  exports: [TypeOrmModule]
})
export class CategoriaModule {}
