import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {Producto} from './entity/producto.entity'
import { CreateProducto } from "./entity/dtos/CreateProducto.dto";
import { generateSku } from 'src/common/sku';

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


        var newProducto = this.productoRepository.create({
        nombre: body.nombre,
        precio: body.precio,
        descripcion: body.descripcion,
        sku:generateSku(body.nombre)
        });        
        return await this.productoRepository.save(newProducto);
    }

    async delete(id: number){
        return await this.productoRepository.delete(id);
    }
}

