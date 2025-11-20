import { Injectable, NotFoundException,BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { PaginationResult } from '../common/interface/paginationResult.interface';
import { paginate } from '../common/helpers/pagination.helper';
import { Pedido } from './entity/pedido.entity';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Zona_Geografica } from 'src/zona_geografica/entity/zona_geografica.entity'; 
import { Carrito_Compra } from 'src/carrito_compra/entity/carrito_compra.entity';
import { Detalle_Pedido } from 'src/detalle_pedido/entity/detalle_pedido.entity';
import { Producto } from 'src/producto/entity/producto.entity'; 
import { CuponDescuentoService } from 'src/cupon_descuento/cupondescuento.service';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
import { UpdatePedido } from './entity/dtos/UpdatePedido.dto';
@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(Zona_Geografica)
    private zonaRepository: Repository<Zona_Geografica>,
    @InjectRepository(Detalle_Pedido)
    private detallePedidoRepository: Repository<Detalle_Pedido>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,

    private cuponService: CuponDescuentoService,
    private carritoService: CarritoCompraService,
  ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.pedidoRepository, {
      query,
      allowedSearchableFields: ['estado', 'tipo_entrega', 'metodo_pago'],
      relations: ['cliente', 'zona', 'cupon', 'repartidor'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async getAll() {
    const found = await this.pedidoRepository.find();
    return found;
  }


  async getOne(id: number) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: ['cliente', 'zona', 'cupon', 'detalle'],
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  async getPedidosByUsuario(usuarioId: number) {
    return await this.pedidoRepository.find({
      where: { cliente: { id: usuarioId } },
      relations: ['zona', 'detalle', 'detalle.producto', 'cupon'],
      order: { id: 'DESC' },
    });
  }
  async updateEstado(pedidoId: number, estado: string) {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    pedido.estado = estado;
    return await this.pedidoRepository.save(pedido);
  }

  async cancelarPedido(id: number) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: ['detalles', 'detalles.producto', 'cupon'],
    }) ;

    if (!pedido) throw new NotFoundException(`Pedido con id ${id} no encontrado`);
    
    for (const detalle of pedido.detalles) {
      detalle.producto.stock += detalle.cantidad;
      await this.productoRepository.save(detalle.producto);
    }
    if (pedido.cupon) {
      await this.cuponService.revertirCupon(pedido.cupon.id);
    }
    pedido.estado = 'cancelado';
    await this.pedidoRepository.save(pedido);

    return { mensaje: `Pedido con id ${id} cancelado correctamente` };
  }

  async borrarPedido(id: number) {
    const pedido = await this.pedidoRepository.findOne({ where: { id } });

    if (!pedido) {
      throw new NotFoundException(`Pedido con id ${id} no encontrado`);
    }

    await this.pedidoRepository.delete(id);
    return { mensaje: `Pedido con id ${id} eliminado correctamente` };
  }

  async updatePedido(pedidoId: number, dto: UpdatePedido) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: ['zona', 'cliente']
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');

    if (pedido.estado !== 'pendiente') {
      throw new BadRequestException('Solo se pueden modificar pedidos pendientes');
    }

    if (dto.direccion_envio) pedido.direccion_envio = dto.direccion_envio;
    if (dto.tipo_entrega) pedido.tipo_entrega = dto.tipo_entrega;
    if (dto.metodo_pago) pedido.metodo_pago = dto.metodo_pago;
    if (dto.fecha_entrega_programada) pedido.fecha_entrega_programada = dto.fecha_entrega_programada;
    
    if (dto.zonaId && dto.tipo_entrega === 'domicilio') {
    const zona = await this.zonaRepository.findOneBy({ id: dto.zonaId });
    if (!zona) throw new NotFoundException('Zona geográfica no encontrada');
      pedido.zona = zona;
      pedido.costo_envio_calculado = zona.costo_envio;
    }
    let descuentoInfo;
    if (dto.codigo_cupon) {
      descuentoInfo = await this.aplicarCupon(dto.codigo_cupon, pedido.total);
      if (descuentoInfo) {
        pedido.total = descuentoInfo.totalConDescuento; // actualizar total con descuento
        pedido.cupon = descuentoInfo.cupon;           // asignar el cupón aplicado
      }
    }
    return await this.pedidoRepository.save(pedido);
  }

  async cambiarEstadoPorRepartidor(pedidoId: number, nuevoEstado: string) {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');

    const estadosPermitidos = ['en_camino', 'entregado','cancelado'];
    if (!estadosPermitidos.includes(nuevoEstado)) {
      throw new BadRequestException('Estado no permitido para repartidor');
    }

    if (nuevoEstado === 'cancelado') {
      for (const detalle of pedido.detalles) {
        detalle.producto.stock += detalle.cantidad;
        await this.productoRepository.save(detalle.producto);
      }
      if (pedido.cupon) {
        await this.cuponService.revertirCupon(pedido.cupon.id);
      }
    }
    pedido.estado = nuevoEstado;
    return await this.pedidoRepository.save(pedido);
  }


  async createPedido(usuarioId: number, dto: CreatePedido) {
    if (!['domicilio', 'retiro_tienda'].includes(dto.tipo_entrega)) {
       throw new BadRequestException('Tipo de entrega inválido');
    }
    // Validar usuario
    const usuario = await this.usuarioRepository.findOneBy({id:usuarioId});
    if (!usuario) {
       throw new NotFoundException('Usuario no encontrado');
    }

    const carrito = await this.obtenerCarrito(usuarioId);
    // Validar carrito vacío
    if (!carrito.detalles || carrito.detalles.length === 0) {
       throw new BadRequestException('El carrito está vacío');
    }

    // Validar productos duplicados en el carrito
    const productosIds = carrito.detalles.map(item => item.producto.id);
    const productosUnicos = new Set(productosIds);
    if (productosIds.length !== productosUnicos.size) {
        throw new BadRequestException('El carrito contiene productos duplicados');
    }

    const totalPedido = this.calcularTotalCarrito(carrito);
    // Validar método de pago
    const metodosValidos = ['contra_entrega', 'pago_local'];
    if (!metodosValidos.includes(dto.metodo_pago)) {
        throw new BadRequestException('Método de pago inválido');
    }
    
    let descuentoInfo;
    if (dto.codigo_cupon) {
        descuentoInfo = await this.aplicarCupon(dto.codigo_cupon, totalPedido);
    }

    // Validar fecha de entrega programada (si existe)
    if (dto.fecha_entrega_programada && dto.fecha_entrega_programada < new Date()) {
       throw new BadRequestException('La fecha de entrega no puede ser anterior a hoy');
    }

    // Validar stock de todos los productos antes de crear el pedido
    for (const item of carrito.detalles) {
      if (item.producto.stock < item.cantidad) {
        throw new BadRequestException(`No hay suficiente stock para el producto ${item.producto.nombre}`);
      }
    }

    const pedido = await this.guardarPedido(usuarioId, dto, descuentoInfo);
    await this.guardarDetallePedido(carrito, pedido);
    await this.carritoService.vaciarCarrito(usuarioId);

    const detalles = await this.detallePedidoRepository.find({
      where: { pedido: { id: pedido.id } },
      relations: ['producto'],
    });

    return {
      pedido,
      totalOriginal: totalPedido,
      totalConDescuento: descuentoInfo?.totalConDescuento ?? totalPedido,
      descuentoAplicado: descuentoInfo?.descuentoAplicado ?? 0,
      detalle: detalles,
    };
  }

  private async obtenerCarrito(usuarioId: number) {
    const carrito = await this.carritoService.verMiCarrito(usuarioId);
    if (!carrito || carrito.detalles.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }
    return carrito;
  }

  private calcularTotalCarrito(carrito: Carrito_Compra): number {
    let total = 0;
    for (const item of carrito.detalles) {
       total += item.producto.precio * item.cantidad;
    }
  return total;
  }

  private async aplicarCupon(codigo: string, total: number) {
    return await this.cuponService.mostrardescuentoaplicado(codigo, total);
  }

  private async guardarPedido(usuarioId: number,dto: CreatePedido,descuentoInfo?: any,) {
    const zona = await this.zonaRepository.findOneBy({ id: dto.zonaId });
    if (!zona) throw new NotFoundException('Zona geográfica no encontrada');

     const costoEnvio = dto.tipo_entrega === 'domicilio' ? zona.costo_envio : 0;

    const pedido = this.pedidoRepository.create({
       cliente: { id: usuarioId } as Usuario,
       zona: dto.tipo_entrega === 'domicilio' ? { id: dto.zonaId } as Zona_Geografica : undefined,
       direccion_envio: dto.direccion_envio=== 'domicilio' ? dto.direccion_envio : 'retiro_tienda',
       costo_envio_calculado: costoEnvio,
       total: descuentoInfo?.totalConDescuento ?? 0,
       estado: 'pendiente',
       tipo_entrega: dto.tipo_entrega,
       metodo_pago: dto.metodo_pago,
       cupon: descuentoInfo?.cupon ?? undefined,
       fecha_entrega_programada: dto.fecha_entrega_programada ?? undefined,
    });

    return await this.pedidoRepository.save(pedido);
}

  private async guardarDetallePedido(carrito: Carrito_Compra, pedido: Pedido) {
    for (const item of carrito.detalles) {
        const detalle = this.detallePedidoRepository.create({
        pedido,
        producto: item.producto,
        cantidad: item.cantidad,
        precioUnitarioCongelado: item.producto.precio,
      });
      await this.detallePedidoRepository.save(detalle);
      // Descontar stock del producto
      item.producto.stock -= item.cantidad;
      await this.productoRepository.save(item.producto);
    }
  }
}
