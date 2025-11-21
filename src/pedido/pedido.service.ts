import { Injectable, NotFoundException,BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
//import { Cron, CronExpression } from '@nestjs/schedule';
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
      relations: ['zona','cupon', 'detalles','detalles.producto'],
      order: { id: 'DESC' },
    });
    if (pedidos.length == 0) {
      return { mensaje: "Aun no has realizado ningún pedido" };
    } 
    return pedidos.map(pedido => ({
      pedidoId: pedido.id,
      estado: pedido.estado,
      tipo_entrega: pedido.tipo_entrega,
      total: Number(pedido.total),
      totalConDescuento: pedido.cupon ? Number(pedido.total) : Number(pedido.total), // si ya calculas el total con descuento
      descuentoAplicado: pedido.cupon ? Number(pedido.total) - Number(pedido.total) : 0, // opcional
      fecha_entrega: pedido.fecha_entrega_programada,
      direccion: pedido.direccion_envio,
      cupon: pedido.cupon ? { codigo: pedido.cupon.codigo, valor: Number(pedido.cupon.valor) } : null,
      detalles: pedido.detalles.map(d => ({
        productoId: d.producto.id,
        nombre: d.producto.nombre,
        cantidad: d.cantidad,
        precioUnitario: Number(d.precioUnitarioCongelado),
      })),
    }));
  }

  async listarPedidosDisponibles() {
    return await this.pedidoRepository.find({
      where: { estado: 'pendiente',tipo_entrega: 'domicilio' },
      relations: ['cliente', 'zona', 'repartidor'],
    });
  }

  async createPedido(usuarioId: number, dto: CreatePedido) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const usuario = await this.obtenerUsuario(entityManager, usuarioId);
      const carrito = await this.obtenerCarrito(usuarioId);

      await this.validarStock(carrito);

      const totalOriginal = this.calcularTotalCarrito(carrito);
      const descuentoInfo = dto.codigo_cupon? await this.aplicarCupon(dto.codigo_cupon, totalOriginal, entityManager): null;
      const pedido = await this.crearPedidoBase(usuarioId, dto, descuentoInfo, entityManager, carrito);
      const detalles = await this.crearDetallesPedido(carrito, pedido, entityManager);

      await this.carritoService.vaciarCarrito(usuarioId);
      return {
        pedidoId: pedido.id,
        clienteId: usuario.id,
        direccion: pedido.direccion_envio ,
        totalOriginal,
        totalConDescuento: descuentoInfo?.totalConDescuento ?? totalOriginal,
        descuentoAplicado: descuentoInfo?.descuentoAplicado ?? 0,
        fecha_entrega_programada: pedido.fecha_entrega_programada,
        detalles,
      };
    });
  }

  async updatePedido(pedidoId: number, dto: UpdatePedido) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedidoConDetalles(pedidoId, entityManager);
      if (pedido.estado !== 'pendiente') throw new BadRequestException('Solo se pueden modificar pedidos pendientes');

      this.actualizarDatosBasicosPedido(pedido, dto);

      if (dto.zonaId && dto.tipo_entrega === 'domicilio') {
        pedido.zona = await this.obtenerZona(entityManager, dto.zonaId);
        pedido.costo_envio_calculado = pedido.zona.costo_envio;
      }

      if (dto.cambios?.length) await this.actualizarDetallesPedido(pedido, dto.cambios, entityManager);

      pedido.total = pedido.detalles.reduce((sum, d) => sum + d.cantidad * d.precioUnitarioCongelado, 0);

      if (dto.codigo_cupon !== undefined) await this.revertirCupon(pedido, dto.codigo_cupon, entityManager);

      await entityManager.save(pedido);

      const detallesPlanos = pedido.detalles.map(d => ({
      productoId: d.producto.id,
      nombre: d.producto.nombre,
      cantidad: d.cantidad,
      precioUnitario: Number(d.precioUnitarioCongelado),
    }));

      return {
      pedidoId: pedido.id,
      clienteId: pedido.cliente.id,
      direccion: pedido.direccion_envio,
      total: Number(pedido.total),
      estado: pedido.estado,
      tipo_entrega: pedido.tipo_entrega,
      metodo_pago: pedido.metodo_pago,
      fecha_entrega: pedido.fecha_entrega_programada,
      detalles: detallesPlanos,
      costo_envio_calculado: Number(pedido.costo_envio_calculado),
      cupon: pedido.cupon ? { codigo: pedido.cupon.codigo, valor: Number(pedido.cupon.valor) } : null,
    };
    });
  }

   async cancelarPedido(id: number) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedidoConDetalles(id, entityManager);
      if (pedido.estado !== 'pendiente') throw new BadRequestException('Solo se pueden cancelar pedidos pendientes');

      await Promise.all(pedido.detalles.map((detalle) => this.revertirStock(detalle, entityManager)));

      pedido.estado = 'cancelado';
      await entityManager.save(pedido);

      if (pedido.cupon)
        await entityManager.createQueryBuilder()
          .update(Cupon_Descuento)
          .set({ usos_disponibles: () => 'usos_disponibles + 1' })
          .where('id = :id', { id: pedido.cupon.id })
          .execute();

      return pedido;
    });
  }

  async tomarPedido(pedidoId: number, repartidorId: number) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedido(pedidoId, entityManager);
      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }
      if (pedido.tipo_entrega === 'retiro_tienda') {
        throw new BadRequestException('Los pedidos de retiro en tienda no pueden ser tomados por repartidores');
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
      const pedido = await this.obtenerPedido(pedidoId, entityManager);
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
  private async revertirCupon(pedido: Pedido, codigoCupon: string | null, entityManager: EntityManager) {
    if (pedido.cupon) {
      await entityManager.createQueryBuilder()
        .update(Cupon_Descuento)
        .set({ usos_disponibles: () => 'usos_disponibles + 1' })
        .where('id = :id', { id: pedido.cupon.id })
        .execute();
      pedido.cupon = null;
    }
    if (codigoCupon) {
      const descuentoInfo = await this.aplicarCupon(codigoCupon, pedido.total, entityManager);
      pedido.total = descuentoInfo.totalConDescuento;
      pedido.cupon = descuentoInfo.cupon;
    }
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

  //@Cron(CronExpression.EVERY_5_MINUTES)
  async handleCron() {
    console.log('Revisando pedidos no recogidos en tienda...');
    await this.anularPedidosNoRecogidos();
  }

  async anularPedidosNoRecogidos() {
    const ahora = new Date();
    const pedidos = await this.pedidoRepository.find({
      where: { tipo_entrega: 'retiro_tienda', estado: 'pendiente' },
      relations: ['detalles', 'detalles.producto', 'cupon'],
    });

    for (const pedido of pedidos) {
      if (pedido.fecha_entrega_programada && pedido.fecha_entrega_programada < ahora) {
        await this.cancelarPedido(pedido.id);
        console.log(`Pedido ${pedido.id} anulado por no ser recogido a tiempo`);
      }
    }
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
  private calcularFechaEntrega(tipo_entrega: string, totalCarrito: number, fechaSolicitada?: Date): Date  {
    let fechaEntrega: Date= new Date();
    if (tipo_entrega === 'retiro_tienda') {
      fechaEntrega = new Date(Date.now() + 60 * 60 * 1000);
    }
    if (tipo_entrega === 'domicilio') {
      if (totalCarrito <= 500) {
        fechaEntrega = new Date();
      } else {
        if (fechaSolicitada) {
          const fecha = new Date(fechaSolicitada);
          if (isNaN(fecha.getTime())) {
            throw new BadRequestException('Fecha de entrega inválida');
          }
          const ahora = new Date();
          const fechaMax = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          if (fecha < ahora || fecha > fechaMax) {
            throw new BadRequestException('Fecha de entrega programada inválida. Debe estar dentro de 7 días.');
          }
        fechaEntrega= fecha;
      } else {
        fechaEntrega= new Date();
      }
    }
  }
  return fechaEntrega;
  }

  private async crearPedidoBase(usuarioId: number,dto: CreatePedido,descuentoInfo: any,entityManager: EntityManager,carrito: Carrito_Compra,) {

    const totalCarrito = this.calcularTotalCarrito(carrito);
    const fechaEntrega = this.calcularFechaEntrega(dto.tipo_entrega, totalCarrito, dto.fecha_entrega_programada);
    const zona =dto.tipo_entrega === 'domicilio'? await entityManager.findOne(Zona_Geografica, { where: { id: dto.zonaId } }): null;
    const pedido = this.pedidoRepository.create({
      cliente: { id: usuarioId } as Usuario,
      zona: zona ?? undefined,
      direccion_envio: dto.tipo_entrega === 'domicilio' ? dto.direccion_envio : 'retiro_tienda',
      costo_envio_calculado: zona ? zona.costo_envio : 0,
      total: descuentoInfo?.totalConDescuento ?? totalCarrito,
      estado: 'pendiente',
      tipo_entrega: dto.tipo_entrega,
      metodo_pago: dto.metodo_pago,
      cupon: descuentoInfo?.cupon ?? undefined,
      fecha_entrega_programada:fechaEntrega,
    });
    return entityManager.save(pedido);
  }

  private async crearDetallesPedido(carrito: Carrito_Compra, pedido: Pedido, entityManager: EntityManager) {
    const detalles = carrito.detalles.map((item) =>
      entityManager.create(Detalle_Pedido, {
        pedido,
        producto: item.producto,
        cantidad: item.cantidad,
        precioUnitarioCongelado: item.producto.precio,
        pedidoId: pedido.id,
        productoId: item.producto.id,
      })
    );

    await Promise.all(
      carrito.detalles.map((item) =>
        entityManager.createQueryBuilder()
          .update(Producto)
          .set({ stock: () => `stock - ${item.cantidad}` })
          .where('id = :id AND stock >= :cantidad', { id: item.producto.id, cantidad: item.cantidad })
          .execute()
      )
    );
   const detallesGuardados = await entityManager.save(detalles);

    return detallesGuardados.map((d) => ({
      productoId: d.productoId,
      nombre: d.producto.nombre,
      cantidad: d.cantidad,
      precioUnitario: Number(d.precioUnitarioCongelado),
    }));
  }

  private actualizarDatosBasicosPedido(pedido: Pedido, dto: UpdatePedido) {
    if (dto.direccion_envio) pedido.direccion_envio = dto.direccion_envio;
    if (dto.tipo_entrega) pedido.tipo_entrega = dto.tipo_entrega;
    if (dto.metodo_pago) pedido.metodo_pago = dto.metodo_pago;
    if (dto.fecha_entrega_programada) {
      const totalCarrito = pedido.detalles.reduce((sum, d) => sum + d.cantidad * d.precioUnitarioCongelado,0);
      const fechaCalculada = this.calcularFechaEntrega(dto.tipo_entrega ?? pedido.tipo_entrega,totalCarrito,dto.fecha_entrega_programada );
      pedido.fecha_entrega_programada = fechaCalculada ;
    }
  }
    private async revertirStock(detalle: Detalle_Pedido, entityManager: EntityManager) {
    await entityManager.createQueryBuilder()
      .update(Producto)
      .set({ stock: () => `stock + ${detalle.cantidad}` })
      .where('id = :id', { id: detalle.producto.id })
      .execute();
  }
  private async actualizarDetalleProducto(detalle: Detalle_Pedido,nuevaCantidad: number,entityManager: EntityManager) {
    const producto = detalle.producto;

    await this.revertirStock(detalle, entityManager);

    const productoActualizado = await entityManager.findOne(Producto, { where: { id: producto.id } });
    if (!productoActualizado) throw new NotFoundException(`Producto con id ${producto.id} no encontrado`);
    if (productoActualizado.stock < nuevaCantidad) throw new BadRequestException(`Stock insuficiente para ${producto.nombre}`);

    detalle.cantidad = nuevaCantidad;
    detalle.precioUnitarioCongelado = producto.precio;
    await entityManager.save(detalle);

    await entityManager.createQueryBuilder()
      .update(Producto)
      .set({ stock: () => `stock - ${nuevaCantidad}` })
      .where('id = :id', { id: producto.id })
      .execute();
  }

  private async actualizarDetallesPedido(pedido: Pedido, cambios: any[], entityManager: EntityManager) {
    const productosActuales = pedido.detalles.map(d => d.producto.id);
    const productosNuevos = cambios.map(c => c.producto_id);

    const eliminados = productosActuales.filter(id => !productosNuevos.includes(id));
    await Promise.all(
      eliminados.map(async (id) => {
        const detalle = pedido.detalles.find(d => d.producto.id === id);
        if (!detalle) return;

        await this.revertirStock(detalle, entityManager);
        await entityManager.delete(Detalle_Pedido, detalle);
      })
    );

    for (const cambio of cambios) {
      const detalle = pedido.detalles.find(d => d.producto.id === cambio.producto_id);
      if (!detalle) throw new NotFoundException(`El pedido no contiene el producto con id ${cambio.producto_id}`);

      await this.actualizarDetalleProducto(detalle, cambio.cantidad, entityManager);
    }
  }

  private async obtenerUsuario(manager: EntityManager, id: number) {
    const usuario = await manager.findOne(Usuario, { where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  private async obtenerPedidoConDetalles(id: number, manager: EntityManager) {
    const pedido = await manager.findOne(Pedido, {
      where: { id },
      relations: ['cliente', 'cupon', 'zona', 'detalles','detalles.producto']
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  private async obtenerPedido(id: number, manager: EntityManager) {
    const pedido = await manager.findOne(Pedido, { where: { id }, relations: ['repartidor'] });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  private async obtenerZona(manager: EntityManager, id: number) {
    const zona = await manager.findOne(Zona_Geografica, { where: { id } });
    if (!zona) throw new NotFoundException('Zona geográfica no encontrada');
    return zona;
  }
}
