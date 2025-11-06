import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import {Usuario} from './entity/usuario.entity'
import { UserService } from './users.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario]),
  ],
  controllers: [UsersController],
  providers: [UserService],
  exports: [TypeOrmModule]
})
export class UsersModule {}
