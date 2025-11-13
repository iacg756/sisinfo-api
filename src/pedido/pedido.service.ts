import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './entity/pedido.entity';
import { CuponDescuentoService } from '../cupon_descuento/cupondescuento.service'; 
@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    
    private readonly cuponService: CuponDescuentoService,
  ) {}

  async getAll() {
    const found = await this.pedidoRepository.find();
    return found;
  }

  async delete(id: number) {
    return await this.pedidoRepository.delete(id);
  }

  async getOne(id: number) {
    const foundById = await this.pedidoRepository.findOneBy({ id });
    if (!foundById) throw new NotFoundException(`Pedido no encontrado`);
    return foundById;
  }

  async aplicarCuponAlPedido(pedidoId:number,codigo:string){
    const pedido=await this.pedidoRepository.findOne({
        where:{id:pedidoId},
        relations:['cupon']
    });
    if(!pedido) throw new NotFoundException('Pedido no encontrado');

    const resultado=await this.cuponService.mostrardescuentoaplicado(codigo, pedido.total,);

    pedido.total=Number(resultado.total_con_descuento);
    pedido.descuento_aplicado=Number(resultado.descuento_aplicado);
    pedido.cupon_codigo = resultado.codigo;
    pedido.cupon = resultado.cupon;

    await this.pedidoRepository.save(pedido);

    return {
        mensaje:'cupon aplicado correctamente',
        pedido,
    }
  }

}