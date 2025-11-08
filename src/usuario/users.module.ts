import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import {Usuario} from './entity/usuario.entity'
import { UserService } from './users.service';
import { HashingModule } from 'src/common/hashing/hashing.module';
import { Rol } from 'src/rol/entity/rol.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario,Rol]),
    HashingModule
  ],
  controllers: [UsersController],
  providers: [UserService],
  exports: [TypeOrmModule]
})
export class UsersModule {}
