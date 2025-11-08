
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsuarioModule } from '../usuario/usuario.module';
import { HashingService } from '../common/hashing/hashing.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Rol } from 'src/rol/entity/rol.entity';

@Module({
  imports: [
    UsuarioModule,
    TypeOrmModule.forFeature([Rol])
  ],

  controllers: [AuthController],

  providers: [AuthService,HashingService],

})
export class AuthModule {}