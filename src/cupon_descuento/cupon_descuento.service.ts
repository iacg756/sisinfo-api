import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cupon_Descuento } from './entity/cupon_descuento.entity';
@Injectable()
export class CuponDescuentoService {
  constructor(
    @InjectRepository(Cupon_Descuento)
    private productoRepository: Repository<Cupon_Descuento>,
   ) {}

  async getAll() {
    const found = await this.productoRepository.find();
    return found;
  }

  async getOne(id: number) {
    const foundById = await this.productoRepository.findOneBy({ id });
    if (!foundById) throw new NotFoundException(`Producto no encontrado`);
    return foundById;
  }
  
  async delete(id: number) {
    return await this.productoRepository.delete(id);
  }
}
