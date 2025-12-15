import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Calificacion } from './entity/calificacion.entity';
import { CreateCalificacion } from './entity/dtos/CreateCalificacion.dto';
import { Pedido } from 'src/pedido/entity/pedido.entity';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class CalificacionService {
  constructor(
    @InjectRepository(Calificacion)
    private readonly calificacionRepository: Repository<Calificacion>,
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.calificacionRepository, {
      query,
      allowedSearchableFields: ['comentario'],
      relations: ['pedido'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async getOne(id: number) : Promise<Calificacion>{
    const calificacion = await this.calificacionRepository.findOne({
      where: { id },
      relations: ['pedido'],
    });
    if (!calificacion) {
      throw new NotFoundException('Calificación no encontrada');
    }
    return calificacion;
  }

  async create(body: CreateCalificacion, clienteId: number): Promise<Calificacion> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: body.pedido_id },
      relations: ['cliente'],
    });

    if (!pedido) {
      throw new NotFoundException('El pedido no existe');
    }

    if (pedido.cliente.id !== clienteId) {
      throw new BadRequestException('No puedes calificar pedidos de otro cliente');
    }

    if (pedido.estado !== 'entregado') {
      throw new BadRequestException(
        'Solo se pueden calificar pedidos que han sido entregados',
      );
    }

    const existeCalificacion = await this.calificacionRepository.findOne({
      where: { pedido: { id: body.pedido_id } },
    });

    if (existeCalificacion) {
      throw new BadRequestException('Este pedido ya ha sido calificado');
    }

    const nuevaCalificacion = this.calificacionRepository.create({
      puntaje: body.puntaje,
      comentario: body.comentario,
      pedido: pedido,
    });

    return await this.calificacionRepository.save(nuevaCalificacion);
  }
}