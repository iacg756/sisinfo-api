import { Injectable,NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Zona_Geografica } from './entity/zona_geografica.entity';

@Injectable()
export class ZonaGeograficaService {
  constructor(
    @InjectRepository(Zona_Geografica)
    private zonaRepository: Repository<Zona_Geografica>,
  ) { }

  async findAll():Promise<Zona_Geografica[]> {
    const zonas = await this.zonaRepository.find();
    if (zonas.length === 0) {
      throw new NotFoundException('No se encontraron zonas geográficas');
    }
    return zonas;
  }
}
