import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SoporteService } from './soporte.service';
import { SoporteController } from './soporte.controller';
import { SalaChat } from './entity/sala_chat.entity';
import { SoporteGateway } from './soporte.gateway';
import { Mensaje } from './entity/mensaje.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            SalaChat,
            Mensaje,
            Usuario // Importante porque el Service usa usuarioRepository
        ])
    ],
    controllers: [SoporteController],
    providers: [SoporteService, SoporteGateway],
    exports: [SoporteService], // Exportamos por si otro módulo lo necesita
})
export class SoporteModule { }