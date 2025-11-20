import { Injectable, NotFoundException,BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository ,DataSource,EntityManager} from 'typeorm';
import { Pedido } from './entity/pedido.entity';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { UpdatePedido } from './entity/dtos/UpdatePedido.dto';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Zona_Geografica } from 'src/zona_geografica/entity/zona_geografica.entity'; 
import { Carrito_Compra } from 'src/carrito_compra/entity/carrito_compra.entity';
import { Detalle_Pedido } from 'src/detalle_pedido/entity/detalle_pedido.entity';
import { Producto } from 'src/producto/entity/producto.entity'; 
import { CuponDescuentoService } from 'src/cupon_descuento/cupondescuento.service';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { paginate } from '../common/helpers/pagination.helper';
import { Cupon_Descuento } from 'src/cupon_descuento/entity/cupon_descuento.entity';
@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(Zona_Geografica)
    private zonaRepository: Repository<Zona_Geografica>,
   @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    
    private cuponService: CuponDescuentoService,
    private carritoService: CarritoCompraService,
    private readonly dataSource:DataSource,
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

  async getOne(id: number) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: ['cliente', 'zona', 'cupon', 'detalles', 'detalles.producto'],
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  async getPedidosByUsuario(usuarioId: number) {
    const pedidos = await this.pedidoRepository.find({
      where: { cliente: { id: usuarioId } },
      relations: ['zona','cupon', 'detalles', 'detalles.producto'],
      order: { id: 'DESC' },
    });
    if (pedidos.length === 0) {
      return { mensaje: "Aun no has realizado ningún pedido" };
    } 
    return pedidos;
  }

  async cancelarPedido(id: number) {
    return await this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await entityManager.findOne(Pedido, {
        where: { id },
        relations: ['detalles', 'detalles.producto', 'cupon'],
      });

      if (!pedido) throw new NotFoundException(`Pedido no encontrado`);
      if (pedido.estado !== 'pendiente') {
        throw new BadRequestException('Solo se pueden cancelar pedidos pendientes');
      }
      for (const detalle of pedido.detalles) {
        await entityManager
        .createQueryBuilder()
        .update(Producto)
        .set({ stock: () => `stock + ${detalle.cantidad}` })
        .where('id = :id', { id: detalle.producto.id })
        .execute();
      }
      pedido.estado = 'cancelado';
      await entityManager.save(pedido);
      if (pedido.cupon) {
        await entityManager
        .createQueryBuilder()
        .update(Cupon_Descuento)
        .set({ usos_disponibles: () => 'usos_disponibles + 1' })
        .where('id = :id', { id: pedido.cupon.id })
        .execute();
      }
      return pedido;
    });
  }

  async borrarPedido(id: number) {
    const pedido = await this.pedidoRepository.findOne({ where: { id } });
    if (!pedido) {
      throw new NotFoundException(`Pedido con id ${id} no encontrado`);
    }
    await this.pedidoRepository.delete(id);
    return { mensaje: `Pedido con id ${id} eliminado correctamente` };
  }

  async createPedido(usuarioId: number, dto: CreatePedido) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const usuario = await entityManager.findOne(Usuario, { where: { id: usuarioId } });
      if (!usuario) throw new NotFoundException('Usuario no encontrado');
      const carrito = await this.obtenerCarrito(usuarioId);
      if (!carrito.detalles || carrito.detalles.length === 0) {
        throw new BadRequestException('El carrito está vacío');
      }
      await this.validarStock(carrito);

      const totalOriginal = this.calcularTotalCarrito(carrito); 
      const metodosValidos = ['contra_entrega', 'pago_local'];
      if (!metodosValidos.includes(dto.metodo_pago)) {
        throw new BadRequestException('Metodo de pago invalido');
      }
      const descuentoInfo = dto.codigo_cupon
        ? await this.aplicarCupon(dto.codigo_cupon, totalOriginal, entityManager)
        : null;
      
      const pedidoGuardado = await this.crearPedidoBase(usuarioId, dto, descuentoInfo, entityManager, carrito);
      const detallesAGuardar = await this.crearDetallesPedido(carrito, pedidoGuardado, entityManager);
      await this.carritoService.vaciarCarrito(usuarioId);
      return {
        pedido: pedidoGuardado,
        totalOriginal,
        totalConDescuento: descuentoInfo?.totalConDescuento ?? totalOriginal,
        descuentoAplicado: descuentoInfo?.descuentoAplicado ?? 0,
        detalles: detallesAGuardar,
      };
    });
  }

  async updatePedido(pedidoId: number, dto: UpdatePedido) {
    return await this.dataSource.transaction(async (entityManager) => {
    const pedido = await entityManager.findOne(Pedido, {
      where: { id: pedidoId },
      relations: ['detalles', 'detalles.producto', 'cupon', 'zona']
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    if (pedido.estado !== 'pendiente') {
      throw new BadRequestException('Solo se pueden modificar pedidos pendientes');
    }
    this.actualizarDatosBasicosPedido(pedido,dto);
    if (dto.zonaId && dto.tipo_entrega === 'domicilio') {
      const zona = await entityManager.findOne(Zona_Geografica, {where: { id: dto.zonaId }});
      if (!zona) throw new NotFoundException('Zona geográfica no encontrada');
      pedido.zona = zona;
      pedido.costo_envio_calculado = zona.costo_envio;
    }
    if (dto.cambios && dto.cambios.length > 0) {
        await this.actualizarDetallesPedido(pedido, dto.cambios, entityManager);
    }  
    let total = pedido.detalles.reduce((sum, d) => sum + d.cantidad * d.precioUnitarioCongelado,0);
    pedido.total = total;

    if (dto.codigo_cupon) {
      const descuentoInfo = await this.aplicarCupon(dto.codigo_cupon, total, entityManager);
      pedido.total = descuentoInfo.totalConDescuento;
      pedido.cupon = descuentoInfo.cupon;
    }
      const pedidoActualizado = await entityManager.save(pedido);
      return pedidoActualizado;
    });
  }

  async listarPedidosDisponibles() {
    return await this.pedidoRepository.find({
      where: { estado: 'pendiente' },
      relations: ['cliente', 'zona', 'repartidor'],
    });
  }

  async tomarPedido(pedidoId: number, repartidorId: number) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await entityManager.findOne(Pedido, {
        where: { id: pedidoId },
        relations: ['repartidor'],
      });
      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }
      if (pedido.estado !== 'pendiente') {
        throw new BadRequestException('El pedido no está disponible para repartidores');
      }
      if (pedido.repartidor) {
        throw new BadRequestException('Este pedido ya fue tomado por otro repartidor');
      }
      pedido.repartidor = { id: repartidorId } as Usuario;
      pedido.estado = 'en_camino';
      return entityManager.save(pedido);
    });
  }
 
  async marcarComoEntregado(pedidoId: number, repartidorId: number) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await entityManager.findOne(Pedido, {
        where: { id: pedidoId },
        relations: ['repartidor'],
      });
      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }
      if (!pedido.repartidor || pedido.repartidor.id !== repartidorId) {
        throw new BadRequestException('Este pedido no está asignado a este repartidor');
      }
      if (pedido.estado !== 'en_camino') {
        throw new BadRequestException('Solo se pueden entregar pedidos en camino');
      }
      pedido.estado = 'entregado';
      return entityManager.save(pedido);
    });
  }

  private async aplicarCupon(codigo: string, total: number, entityManager: EntityManager) {
    const descuentoInfo = await this.cuponService.mostrardescuentoaplicado(codigo, total);
    if (descuentoInfo.cupon) {
      const res = await entityManager.createQueryBuilder()
        .update(Cupon_Descuento)
        .set({ usos_disponibles: () => 'usos_disponibles - 1' })
        .where('id = :id AND usos_disponibles > 0', { id: descuentoInfo.cupon.id })
        .execute();
      if (res.affected === 0) throw new BadRequestException('El cupón ya no tiene usos disponibles');
    }
    return descuentoInfo;
  }

  async validarCupon(codigo: string, usuarioId: number) {
    const carrito = await this.obtenerCarrito(usuarioId);
    const totalOriginal = this.calcularTotalCarrito(carrito);

    const descuentoInfo = await this.cuponService.mostrardescuentoaplicado(codigo, totalOriginal);
    return {
      totalOriginal,
      totalConDescuento: descuentoInfo.totalConDescuento,
      descuentoAplicado: descuentoInfo.descuentoAplicado,
      cupon: descuentoInfo.cupon,
    };
  }

  private async obtenerCarrito(usuarioId: number) {
    const carrito = await this.carritoService.verMiCarrito(usuarioId);
    if (!carrito || carrito.detalles.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }
    return carrito;
  }

  private async validarStock(carrito: Carrito_Compra) {
    for (const item of carrito.detalles) {
      if (item.producto.stock < item.cantidad) {
        throw new BadRequestException(`Stock insuficiente para ${item.producto.nombre}`);
      }
    }
  }
  private calcularTotalCarrito(carrito: Carrito_Compra): number {
    let total = 0;
    for (const item of carrito.detalles) {
       total += item.producto.precio * item.cantidad;
    }
    return total;
  }
private async crearPedidoBase(
    usuarioId: number,
    dto: CreatePedido,
    descuentoInfo: any,
    entityManager: EntityManager,
    carrito: Carrito_Compra,
  ) {
    const zona = dto.tipo_entrega === 'domicilio'
      ? await entityManager.findOne(Zona_Geografica, { where: { id: dto.zonaId } })
      : null;

    const pedido = this.pedidoRepository.create({
      cliente: { id: usuarioId } as Usuario,
      zona: zona ?? undefined,
      direccion_envio: dto.tipo_entrega === 'domicilio' ? dto.direccion_envio : 'retiro_tienda',
      costo_envio_calculado: zona ? zona.costo_envio : 0,
      total: descuentoInfo?.totalConDescuento ?? this.calcularTotalCarrito(carrito),
      estado: 'pendiente',
      tipo_entrega: dto.tipo_entrega,
      metodo_pago: dto.metodo_pago,
      cupon: descuentoInfo?.cupon ?? undefined,
      fecha_entrega_programada:
        dto.fecha_entrega_programada ??
        (dto.tipo_entrega === 'retiro_tienda' ? new Date(Date.now() + 60 * 60 * 1000) : undefined),
    });

    return entityManager.save(pedido);
  }

  private async crearDetallesPedido(carrito: Carrito_Compra, pedido: Pedido, entityManager: EntityManager) {
    const detalles: Detalle_Pedido[] = [];
    for (const item of carrito.detalles) {
      const producto = await entityManager.findOne(Producto, { where: { id: item.producto.id } });
      if (!producto || producto.stock < item.cantidad) throw new BadRequestException(`Producto ${item.producto.nombre} no disponible`);

      const res = await entityManager.createQueryBuilder()
        .update(Producto)
        .set({ stock: () => `stock - ${item.cantidad}` })
        .where('id = :id AND stock >= :cantidad', { id: producto.id, cantidad: item.cantidad })
        .execute();

      if (res.affected === 0) throw new BadRequestException(`Stock insuficiente para ${item.producto.nombre}`);

      const detalle = entityManager.create(Detalle_Pedido, {
        pedido,
        producto,
        cantidad: item.cantidad,
        precioUnitarioCongelado: producto.precio,
        pedidoId: pedido.id,
        productoId: producto.id,
      });
      detalles.push(detalle);
    }
    return entityManager.save(detalles);
  }

  private actualizarDatosBasicosPedido(pedido: Pedido, dto: UpdatePedido) {
    if (dto.direccion_envio) pedido.direccion_envio = dto.direccion_envio;
    if (dto.tipo_entrega) pedido.tipo_entrega = dto.tipo_entrega;
    if (dto.metodo_pago) pedido.metodo_pago = dto.metodo_pago;
    if (dto.fecha_entrega_programada) pedido.fecha_entrega_programada = dto.fecha_entrega_programada;
  }

  private async actualizarDetallesPedido(pedido: Pedido, cambios: any[], entityManager: EntityManager) {
    for (const cambio of cambios) {
      const detalle = pedido.detalles.find(d => d.producto.id === cambio.producto_id);
      if (!detalle) throw new NotFoundException(`El pedido no contiene el producto con id ${cambio.producto_id}`);

      const producto = detalle.producto;
      await entityManager.createQueryBuilder()
        .update(Producto)
        .set({ stock: () => `stock + ${detalle.cantidad}` })
        .where('id = :id', { id: producto.id })
        .execute();

      const stockActualizado = producto.stock + detalle.cantidad;
      if (stockActualizado < cambio.cantidad) throw new BadRequestException(`Stock insuficiente para ${producto.nombre}`);

      detalle.cantidad = cambio.cantidad;
      detalle.precioUnitarioCongelado = producto.precio;

      await entityManager.createQueryBuilder()
        .update(Producto)
        .set({ stock: () => `stock - ${detalle.cantidad}` })
        .where('id = :id', { id: producto.id })
        .execute();

      await entityManager.save(detalle);
    }
  }
}
