import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Devolucion } from './entity/devolucion.entity';
import { CreateDevolucion } from './entity/dto/CreateDevolucion.dto';
import { UpdateDevolucion } from './entity/dto/UpdateDevolucion.dto';
import { Pedido } from 'src/pedido/entity/pedido.entity';
import { VentaPos } from 'src/VentaPos/entity/VentaPos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Detalle_Pedido } from 'src/detalle_pedido/entity/detalle_pedido.entity';
import { DetalleVentaPos } from 'src/DetalleVentaPos/entity/DetalleVentaPos.entity';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class DevolucionService {
  constructor(
    @InjectRepository(Devolucion)
    private devolucionRepository: Repository<Devolucion>,
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(VentaPos)
    private ventaPosRepository: Repository<VentaPos>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Detalle_Pedido)
    private detallePedidoRepository: Repository<Detalle_Pedido>,
    @InjectRepository(DetalleVentaPos)
    private detalleVentaPosRepository: Repository<DetalleVentaPos>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.devolucionRepository, {
      query,
      allowedSearchableFields: ['motivo', 'estado'],
      relations: ['pedido', 'ventaPos'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async getOne(id: number) {
    const devolucion = await this.devolucionRepository.findOne({
      where: { id },
      relations: ['pedido', 'ventaPos'],
    });
    if (!devolucion) throw new NotFoundException('Devolución no encontrada');
    return devolucion;
  }

  async create(body: CreateDevolucion) {
    if (!body.pedido_id && !body.venta_pos_id) {
      throw new BadRequestException('Debe proporcionar un ID de Pedido o de Venta POS');
    }

    // CORRECCIÓN: Inicializar como undefined en lugar de null
    let pedido: Pedido | undefined;
    let ventaPos: VentaPos | undefined;

    if (body.pedido_id) {
      // Usamos una variable temporal para buscar
      const pedidoEncontrado = await this.pedidoRepository.findOneBy({ id: body.pedido_id });
      
      if (!pedidoEncontrado) throw new NotFoundException('Pedido no encontrado');
      
      if (pedidoEncontrado.estado !== 'cancelado') {
        pedidoEncontrado.estado = 'cancelado';
        await this.pedidoRepository.save(pedidoEncontrado);
      }
      // Asignamos el objeto encontrado a la variable que usaremos en create
      pedido = pedidoEncontrado;
    }

    if (body.venta_pos_id) {
      // Usamos una variable temporal para buscar
      const ventaPosEncontrada = await this.ventaPosRepository.findOneBy({ id: body.venta_pos_id });

      if (!ventaPosEncontrada) throw new NotFoundException('Venta POS no encontrada');

      // (Asumiendo que agregaste el campo estado a VentaPos como hablamos)
      if (ventaPosEncontrada.estado !== 'cancelado') {
        ventaPosEncontrada.estado = 'cancelado';
        await this.ventaPosRepository.save(ventaPosEncontrada);
      }
      // Asignamos el objeto encontrado a la variable que usaremos en create
      ventaPos = ventaPosEncontrada;
    }

    const nuevaDevolucion = this.devolucionRepository.create({
      pedido: pedido,       // Ahora es Pedido | undefined
      ventaPos: ventaPos,   // Ahora es VentaPos | undefined
      motivo: body.motivo,
      estadoStockDevuelto: body.estadoStockDevuelto,
      estado: 'aprobado',
    });

    const devolucionGuardada = await this.devolucionRepository.save(nuevaDevolucion);

    if (body.estadoStockDevuelto === 'buen_estado') {
      if (pedido) {
        const detalles = await this.detallePedidoRepository.find({
          where: { pedido: { id: pedido.id } },
          relations: ['producto'],
        });

        for (const det of detalles) {
          const producto = det.producto;
          producto.stock += det.cantidad;
          if (producto.stock > 0 && producto.estado_disponibilidad === 'agotado') {
            producto.estado_disponibilidad = 'disponible';
          }
          await this.productoRepository.save(producto);
        }
      }

      if (ventaPos) {
        const detalles = await this.detalleVentaPosRepository.find({
          where: { ventaPos: { id: ventaPos.id } },
          relations: ['producto'],
        });

        for (const det of detalles) {
          const producto = det.producto;
          producto.stock += det.cantidad;
          if (producto.stock > 0 && producto.estado_disponibilidad === 'agotado') {
             producto.estado_disponibilidad = 'disponible';
          }
          await this.productoRepository.save(producto);
        }
      }
    }

    return devolucionGuardada;
  }

  async update(id: number, body: UpdateDevolucion) {
    const devolucion = await this.getOne(id);
    Object.assign(devolucion, body);
    return await this.devolucionRepository.save(devolucion);
  }

  async delete(id: number) {
    const devolucion = await this.getOne(id);
    return await this.devolucionRepository.remove(devolucion);
  }
}