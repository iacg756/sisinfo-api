
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../usuario/users.module';
import { HashingService } from '../common/hashing/hashing.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from 'src/usuario/entity/usuario.entity';

@Module({
  imports: [
    UsersModule
  ],

  controllers: [AuthController],

  providers: [AuthService,HashingService],

})
export class AuthModule {}