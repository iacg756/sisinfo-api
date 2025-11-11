import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Lote } from "./entity/lote.entity";
import { Repository } from "typeorm";
import { Producto } from "src/producto/entity/producto.entity";
import { CreateLote } from "./entity/dtos/CreateLote.dto";

@Injectable()
export class LoteService{
    constructor(
        @InjectRepository(Lote)
        private readonly loteRepository:Repository<Lote>,
        @InjectRepository(Producto)
        private readonly productoRepository:Repository<Producto>,
    ){}
    async getAll(){
        return await this.loteRepository.find();
    }
    async createLote(body:CreateLote){
        if(body.cantidad<1) throw new Error('Cantidad del lote negativa');
        const producto=await this.productoRepository.findOneBy({id:body.productoId})
        if(!producto) throw new NotFoundException('Producto no registrado');
        producto.stockActual=producto.stockActual+body.cantidad;
        await this.productoRepository.save(producto);
        const lote=this.loteRepository.create({
            producto:producto,
            fechaVencimiento:body.fechaVencimiento,
            codigoLote:body.codigoLote,
            cantidad:body.cantidad,
        });
        
        await this.loteRepository.save(lote);
        return lote;
    }
}