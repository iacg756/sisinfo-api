import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioController } from './usuario.controller';
import {Usuario} from './entity/usuario.entity'
import { UsuarioService } from './usuario.service';
import { HashingModule } from 'src/common/hashing/hashing.module';
import { Rol } from 'src/rol/entity/rol.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario,Rol]),
    HashingModule
  ],
  controllers: [UsuarioController],
  providers: [UsuarioService],
  exports: [TypeOrmModule]
})
export class UsuarioModule {}
