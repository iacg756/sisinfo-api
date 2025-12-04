
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsuarioModule } from '../usuario/usuario.module';
import { HashingService } from '../common/hashing/hashing.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from 'src/rol/entity/rol.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
import { CarritoCompraModule } from 'src/carrito_compra/carrito_compra.module';
import { ConfigModule } from '@nestjs/config';

import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    UsuarioModule,
    ConfigModule.forRoot({
      envFilePath: '.development.env',
      isGlobal: true,
    }),
    TypeOrmModule.forFeature([Rol]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
    PassportModule,
    CarritoCompraModule
  ],

  controllers: [AuthController],

  providers: [AuthService, HashingService, CarritoCompraService, JwtStrategy],
  exports: [JwtStrategy, PassportModule]

})
export class AuthModule { }