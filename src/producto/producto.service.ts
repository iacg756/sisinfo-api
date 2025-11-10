import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entity/producto.entity';
import { CreateProducto } from "./entity/dtos/CreateProducto.dto";
import { generateSku } from 'src/common/sku';
import { Categoria } from 'src/categoria/entity/categoria.entity';
import { UpdateProducto } from './entity/dtos/UpdateProducto.dto';

@Injectable()
export class ProductoService{
    constructor(
        @InjectRepository(Producto)
        private productoRepository: Repository<Producto>,

        @InjectRepository(Categoria)
        private categoriaRepository: Repository<Categoria>,
    ) {}

    async getAll(){
        var found=await this.productoRepository.find();
        return found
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
            estado_disponibilidad:body.disponibilidad,
        });        
        
        return await this.productoRepository.save(newProducto);
    }

    async delete(id: number){
        return await this.productoRepository.delete(id);
    }

    async getOne(id:number){
        const foundById = await this.productoRepository.findOneBy({ id });
        if (!foundById) throw new NotFoundException(`Producto no encontrado`);
        return foundById;
    }

    async searchByName(search: string) {
    const productos= await this.productoRepository
       .createQueryBuilder('producto')
       .where('LOWER(producto.nombre) LIKE :name', { name: `%${search.toLowerCase()}%` })
       .getMany();

       if(productos.length==0){
        throw new NotFoundException(`No se encontró ningun producto con nombre que contenga ${search}`)
       }
       return productos;
    }

    async update(id:number,body:UpdateProducto){
        var producto = await this.productoRepository.findOneBy({id})
        if (!producto) throw new NotFoundException('Producto no encontrado');
        const {categoria,...prod}=body;
        Object.assign(producto,prod);
        var cat=await this.categoriaRepository.findOne({where:{nombre:categoria}});
        if(!cat) throw new NotFoundException('Categoria no encontrada');
        producto.categoria=cat;
       await this.categoriaRepository.update(id, producto);
       return this.getOne(id); 
    }
}
