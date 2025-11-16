import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductoController } from './producto.controller';
import {Producto} from './entity/producto.entity'
import { ProductoService } from './producto.service';
import { Categoria } from 'src/categoria/entity/categoria.entity';
import { Proveedor } from 'src/proveedor/entity/proveedor.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Alerta } from 'src/alerta/entity/alerta.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto, Categoria, Proveedor,Usuario, Alerta])
  ],
  controllers: [ProductoController],
  providers: [ProductoService],
  exports: [TypeOrmModule]
})
export class ProductoModule {}