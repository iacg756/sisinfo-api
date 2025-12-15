import { 
  Injectable, 
  NotFoundException ,
  BadRequestException
} from '@nestjs/common';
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
  async getOne(id: number): Promise<Cupon_Descuento> {
    const foundById = await this.cupondescuentoRepository.findOneBy({ id });
    if (!foundById) throw new NotFoundException('Cupon no encontrado');
    return foundById;
  }

  async getByCodigo(codigo:string): Promise<Cupon_Descuento>{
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

  async create(body: CreateCuponDescuento): Promise<Cupon_Descuento> {
    const existing = await this.cupondescuentoRepository.findOneBy({ codigo: body.codigo });
    if (existing) throw new BadRequestException('El codigo del cupon ya existe');

    const newcupon =this.cupondescuentoRepository.create(body);
    return await this.cupondescuentoRepository.save(newcupon);
 }

 async update(id:number,body:UpdateCuponDescuento): Promise<Cupon_Descuento>{
    const cupon = await this.cupondescuentoRepository.findOneBy({ id });
    if (!cupon) throw new NotFoundException('Cupon de descuento no encontrado');

    Object.assign(cupon, body);
    await this.cupondescuentoRepository.save(cupon);
    return this.getOne(id);
 }
  async delete(id: number): Promise<Cupon_Descuento> {
    const cupon = await this.cupondescuentoRepository.findOneBy({ id });
    if (!cupon) throw new NotFoundException('Cupón no encontrado');
  
    await this.cupondescuentoRepository.delete(id);
    return cupon; 
  }

 async calculateCuponDiscount(codigo:string, total:number){
  const cupon = await this.getByCodigo(codigo);
  if (!cupon) throw new NotFoundException('Cupón no encontrado');

  let descuento = 0;
  if (cupon.es_porcentaje) {
    descuento = (total * cupon.valor) / 100;
  } else {
    descuento = cupon.valor;

    if (total <= descuento) {
      throw new NotFoundException('El monto de la compra debe ser mayor al valor del cupón');
    }
  }
  const totalConDescuento = total - descuento;

  return{
    cupon,
    totalOriginal:total,
    totalConDescuento,
    descuentoAplicado:descuento,
    codigo:cupon.codigo,
  }
 }
}
