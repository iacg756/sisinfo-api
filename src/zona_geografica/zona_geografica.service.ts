import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Zona_Geografica } from './entity/zona_geografica.entity';

@Injectable()
export class ZonaGeograficaService {
    constructor(
        @InjectRepository(Zona_Geografica)
        private zonaRepository: Repository<Zona_Geografica>,
    ) { }

    async findAll() {
        return await this.zonaRepository.find();
    }
}
