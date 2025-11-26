import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Zona_Geografica } from './entity/zona_geografica.entity';
import { ZonaGeograficaController } from './zona_geografica.controller';
import { ZonaGeograficaService } from './zona_geografica.service';

@Module({
    imports: [TypeOrmModule.forFeature([Zona_Geografica])],
    controllers: [ZonaGeograficaController],
    providers: [ZonaGeograficaService],
    exports: [ZonaGeograficaService],
})
export class ZonaGeograficaModule { }
