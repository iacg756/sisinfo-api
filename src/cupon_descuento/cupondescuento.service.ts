import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cupon_Descuento } from './entity/cupon_descuento.entity';
import { CreateCuponDescuento } from './entity/dtos/CreateCuponDescuento.dto';
import { UpdateCuponDescuento } from './entity/dtos/UpdateCuponDescuento.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';
@Injectable()
export class CuponDescuentoService {
  constructor(
    @InjectRepository(Cupon_Descuento)
    private cupondescuentoRepository: Repository<Cupon_Descuento>,
   ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.cupondescuentoRepository, {
      query,
      allowedSearchableFields: ['codigo', 'valor'],
      relations: [],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }
  async getOne(id: number) {
    const foundById = await this.cupondescuentoRepository.findOneBy({ id });
    if (!foundById) throw new NotFoundException('Cupon no encontrado');
    return foundById;
  }

  async getByCodigo(codigo:string){
    const cupon = await this.cupondescuentoRepository.findOneBy({ codigo });
    if (!cupon) throw new NotFoundException('Cupon no valido');
    
    if (cupon.fecha_vencimiento && cupon.fecha_vencimiento < new Date()) {
    throw new NotFoundException('El cupon ha expirado');
    }

    if (cupon.usos_disponibles !== null && cupon.usos_disponibles !== undefined) {
      if (cupon.usos_disponibles <= 0) {
        throw new NotFoundException('El cupón ya no tiene usos disponibles');
      }
    }
    return cupon;
  }

  async delete(id: number) {
    return await this.cupondescuentoRepository.delete(id);
  }

  async create(body: CreateCuponDescuento) {
    const existing = await this.cupondescuentoRepository.findOneBy({ codigo: body.codigo });
    if (existing) throw new NotFoundException('El codigo del cupon ya existe');

    const newcupon =this.cupondescuentoRepository.create(body);
    return await this.cupondescuentoRepository.save(newcupon);
 }

 async update(id:number,body:UpdateCuponDescuento){
    const cupon = await this.cupondescuentoRepository.findOneBy({ id });
    if (!cupon) throw new NotFoundException('Cupon de descuento no encontrado');

    Object.assign(cupon, body);
    await this.cupondescuentoRepository.save(cupon);
    return this.getOne(id);
 }

 //esta funcion solo modifica y valida el descuento y la disponibilidad, 
 //no cambia el monto total del pedido 
 async mostrardescuentoaplicado(codigo:string, total:number){
  const cupon = await this.getByCodigo(codigo);
  if (!cupon) throw new NotFoundException('Cupón no encontrado');

  let descuento = 0;
  if (cupon.es_porcentaje) {
    descuento = (total * cupon.valor) / 100;
  } else {
    descuento = cupon.valor;

    //opcional, esto controla que el monto total sea mayor al descuento 
    if (total <= descuento) {
      throw new NotFoundException('El monto de la compra debe ser mayor al valor del cupón');
    }
  }

  const totalConDescuento = total - descuento;
  if (cupon.usos_disponibles !== null && cupon.usos_disponibles !== undefined) {
    cupon.usos_disponibles -= 1;
    await this.cupondescuentoRepository.save(cupon);
  }

  return{
    cupon,
    totalOriginal:total,
    totalConDescuento,
    descuentoAplicado:descuento,
    codigo:cupon.codigo,
  }
 }

  async revertirCupon(cuponId: number, cantidad: number = 1) {
    const cupon = await this.cupondescuentoRepository.findOneBy({ id: cuponId });
    if (!cupon) throw new NotFoundException('Cupon no encontrado');

    if (cupon.usos_disponibles !== null && cupon.usos_disponibles !== undefined) {
      cupon.usos_disponibles += cantidad; // restaura el uso
      await this.cupondescuentoRepository.save(cupon);
    }
    return cupon;
  }

}
