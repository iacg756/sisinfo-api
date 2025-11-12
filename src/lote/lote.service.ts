import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Lote } from './entity/lote.entity';
import { Repository } from 'typeorm';
import { Producto } from 'src/producto/entity/producto.entity';
import { CreateLote } from './entity/dtos/CreateLote.dto';
import { UpdateLote } from './entity/dtos/UpdateLote.dto';
import { ADDRGETNETWORKPARAMS } from 'dns';

@Injectable()
export class LoteService {
  constructor(
    @InjectRepository(Lote)
    private readonly loteRepository: Repository<Lote>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async getAll() {
    return await this.loteRepository.find();
  }

  async createLote(body: CreateLote) {
    if (body.cantidad < 1) throw new Error('Cantidad del lote negativa');
    const producto = await this.productoRepository.findOneBy({
      id: body.productoId,
    });
    if (!producto) throw new NotFoundException('Producto no registrado');
    producto.stock = producto.stock + body.cantidad;
    await this.productoRepository.save(producto);
    const lote = this.loteRepository.create({
      producto: producto,
      fechaVencimiento: body.fechaVencimiento,
      codigoLote: body.codigoLote,
      cantidad: body.cantidad,
    });

    await this.loteRepository.save(lote);
    return lote;
  }

  async deleteLote(idLote: number){
    const lote = await this.loteRepository.findOneBy({
      id: idLote
    });

    if (!lote) throw new NotFoundException('Lote no registrado');

    const producto = await this.productoRepository.findOneBy({
      id: lote?.producto.id
    });

    if (!producto) throw new NotFoundException('Producto no registrado');

    producto.stock = producto.stock - lote.cantidad;
    await this.productoRepository.save(producto);
    return await this.loteRepository.delete(idLote);
  }

  async updateLote(idLote: number, body: UpdateLote){
    const loteAEncontrar = await this.loteRepository.findOneBy({ id:idLote });
    if (!loteAEncontrar) throw new NotFoundException('Lote no registrado');

    const cantidadVieja = loteAEncontrar.cantidad;

    const {producto_id, ...prod} = body;
    Object.assign(loteAEncontrar, prod);

    const productoAEncontrar = await this.productoRepository.findOne({ 
      where: {id: producto_id}
    });
    if (!productoAEncontrar) throw new NotFoundException('Producto no registrado');

    loteAEncontrar.producto = productoAEncontrar;

    productoAEncontrar.stock = productoAEncontrar.stock - cantidadVieja;
    productoAEncontrar.stock = productoAEncontrar.stock + body.cantidad;
    await this.productoRepository.save(productoAEncontrar);
    
    loteAEncontrar.cantidad = body.cantidad;
    await this.loteRepository.save(loteAEncontrar);
    
    return loteAEncontrar;
  }
}
