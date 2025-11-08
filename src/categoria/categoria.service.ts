import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './entity/categoria.entity';
@Injectable()
export class CategoriaService {
    constructor(
        @InjectRepository(Categoria)
        private categoriaRepository: Repository<Categoria>,
    ) {}

    getAll(){
        return this.categoriaRepository.find();
    }

    getOne(id: number){
        return this.categoriaRepository.findOneBy({ id });
    }

    async create(body:Partial<Categoria>){
    const newUser = this.categoriaRepository.create(body);
    return await this.categoriaRepository.save(newUser);
    }

    async delete(id: number){
        return await this.categoriaRepository.delete(id);
    }

    async searchByName(search: string) {
    return await this.categoriaRepository
       .createQueryBuilder('categoria')
       .where('LOWER(categoria.nombre) LIKE :name', { name: `%${search.toLowerCase()}%` })
       .getMany();
    }

}
