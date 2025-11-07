import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {Producto} from './entity/producto.entity'
import { CreateProducto } from "./entity/dtos/CreateProducto.dto";

@Injectable()
export class ProductoService{
    constructor(
        @InjectRepository(Producto)
        private productoRepository: Repository<Producto>,
    ) {}

    getAll(){
        return this.productoRepository.find();
    }

    async create(body:CreateProducto){
        const newproducto = this.productoRepository.create({
        nombre: body.nombre,
        precio: body.precio,
        descripcion: body.descripcion,
        sku:""
        });        

        return await this.productoRepository.save(newproducto);
    }

    async delete(id: number){
        return await this.productoRepository.delete(id);
    }
}

