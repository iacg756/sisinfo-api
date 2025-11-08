import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entity/producto.entity';
import { CreateProducto } from "./entity/dtos/CreateProducto.dto";
import { generateSku } from 'src/common/sku';
import { Categoria } from 'src/categoria/entity/categoria.entity';

@Injectable()
export class ProductoService{
    constructor(
        @InjectRepository(Producto)
        private productoRepository: Repository<Producto>,

        @InjectRepository(Categoria)
        private categoriaRepository: Repository<Categoria>,
    ) {}

    getAll(){
        return this.productoRepository.find();
    }

    async create(body:CreateProducto){

        const categoria = await this.categoriaRepository.findOneBy({
           nombre: body.categoria,
        });

        if (!categoria) {
            throw new NotFoundException(`La categoría con nombre '${body.categoria}' no existe.`);
        }

        var newProducto = this.productoRepository.create({
            nombre: body.nombre,
            precio: body.precio,
            descripcion: body.descripcion,
            sku: generateSku(body.nombre),
            categoria: categoria,
        });        
        
        return await this.productoRepository.save(newProducto);
    }

    async delete(id: number){
        return await this.productoRepository.delete(id);
    }
}