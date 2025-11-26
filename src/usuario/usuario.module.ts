import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioController } from './usuario.controller';
import {Usuario} from './entity/usuario.entity'
import { UsuarioService } from './usuario.service';
import { HashingModule } from 'src/common/hashing/hashing.module';
import { Rol } from 'src/rol/entity/rol.entity';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
import { CarritoCompraModule } from 'src/carrito_compra/carrito_compra.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario,Rol]),
    HashingModule,
    CarritoCompraModule
  ],
  controllers: [UsuarioController],
  providers: [UsuarioService,CarritoCompraService],
  exports: [TypeOrmModule]
})
export class UsuarioModule {}
