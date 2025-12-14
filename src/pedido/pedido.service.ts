import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
//import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource, EntityManager, Repository } from 'typeorm';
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
import { DevolucionService } from 'src/devolucion/devolucion.service';
import { log } from 'console';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,

    private cuponService: CuponDescuentoService,
    private carritoService: CarritoCompraService,
    private devolucionService: DevolucionService,
    private readonly dataSource: DataSource,
  ) { }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.pedidoRepository, {
      query,
      allowedSearchableFields: [
        'id',
        'cliente.nombre',
        'estado',
        'tipo_entrega',
        'metodo_pago',
      ],
      relations: [
        'cliente',
        'cupon',
        'repartidor',
        'detalles',
        'detalles.producto',
      ],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async getOne(id: number) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: ['cliente', 'cupon', 'detalles', 'detalles.producto'],
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  async getPedidosByUsuario(usuarioId: number) {
    const pedidos = await this.pedidoRepository.find({
      where: { cliente: { id: usuarioId } },
      relations: ['cupon', 'detalles', 'detalles.producto'],
      order: { id: 'DESC' },
    });
    if (pedidos.length == 0) {
      return { mensaje: 'Aun no has realizado ningún pedido' };
    }
    return pedidos.map((pedido) => ({
      id: pedido.id,
      estado: pedido.estado,
      tipo_entrega: pedido.tipo_entrega,
      total_original: pedido.total_original,
      total_con_descuento: pedido.total_con_descuento,
      descuento_aplicado: pedido.total_original - pedido.total_con_descuento,
      costo_envio: pedido.costo_envio,
      total_final: pedido.total_final,
      fecha_entrega: pedido.fecha_entrega,
      direccion_envio: pedido.direccion_envio,
      notas: pedido.notas,
      longitud: pedido.longitud,
      latitud: pedido.latitud,
      creado_en: pedido.creado_en,
      metodo_pago: pedido.metodo_pago,
      detalles: this.mapDetalles(pedido.detalles),
      cupon: pedido.cupon
        ? {
          codigo: pedido.cupon.codigo,
          valor: Number(pedido.cupon.valor),
          es_porcentaje: pedido.cupon.es_porcentaje,
        }
        : null,
    }));
  }

  async listarPedidosDisponibles() {
    return await this.pedidoRepository.find({
      where: { estado: 'pendiente', tipo_entrega: 'domicilio' },
      relations: ['cliente', 'repartidor'],
    });
  }

  async createPedido(usuario_id: number, dto: CreatePedido) {
    this.validarHorarioPedido();
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const usuario = await this.obtenerUsuario(entityManager, usuario_id);
      const carrito = await this.obtenerCarrito(usuario_id);
      await this.validarStock(carrito);

      const zona =
        dto.tipo_entrega === 'domicilio'
          ? await entityManager.findOne(Zona_Geografica, {
            where: { id: dto.zona_id },
          })
          : null;

      const total_original = this.calcularTotalCarrito(carrito);
      const totales = await this.calcularTotalesBase(
        total_original,
        dto.tipo_entrega,
        zona ?? undefined,
        dto.codigo_cupon,
      );
      const fecha_entrega = this.calcularFechaEntrega(
        dto.tipo_entrega,
        totales.total_original,
        dto.fecha_entrega,
      );

      let cupon: Cupon_Descuento | null = null;
      if (dto.codigo_cupon) {
        const descuentoInfo = await this.aplicarCupon(
          dto.codigo_cupon,
          totales.total_original,
          entityManager,
        );
        cupon = descuentoInfo.cupon;
      }
      console.log(dto);
      const pedido = entityManager.create(Pedido, {
        cliente: { id: usuario_id } as Usuario,
        direccion_envio:
          dto.tipo_entrega === 'domicilio'
            ? dto.direccion_envio
            : 'retiro_tienda',
        notas: dto.notas || '',
        longitud: dto.longitud || 0,
        latitud: dto.latitud || 0,
        costo_envio: zona ? zona.costo_envio : 0,
        total_original: totales.total_original,
        total_con_descuento: totales.total_con_descuento,
        total_final: totales.total_final,
        estado: 'pendiente',
        tipo_entrega: dto.tipo_entrega,
        metodo_pago: dto.metodo_pago,
        fecha_entrega: fecha_entrega,
        cupon,
      });
      const pedido_guardado = await entityManager.save(pedido);
      const detalles = await this.crearDetallesPedido(
        carrito,
        pedido_guardado,
        entityManager,
      );

      await this.carritoService.vaciarCarrito(usuario_id);
      return {
        pedido_id: pedido_guardado,
        detalles,
        mensaje:
          dto.tipo_entrega === 'retiro_tienda'
            ? 'El pedido se anulará si no se recoge en 1 hora.'
            : undefined,
      };
    });
  }

  async updatePedido(pedidoId: number, dto: UpdatePedido) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedidoConDetalles(
        pedidoId,
        entityManager,
      );
      if (pedido.estado === 'cancelado' || pedido.estado === 'entregado')
        throw new BadRequestException(
          'Solo se pueden modificar pedidos pendientes o en camino',
        );

      if (dto.direccion_envio) pedido.direccion_envio = dto.direccion_envio;
      if (dto.notas) pedido.notas = dto.notas;
      if (dto.longitud) pedido.longitud = dto.longitud;
      if (dto.latitud) pedido.latitud = dto.latitud;
      if (dto.tipo_entrega) pedido.tipo_entrega = dto.tipo_entrega;
      if (dto.metodo_pago) pedido.metodo_pago = dto.metodo_pago;

      if (dto.repartidor_id) {
        const repartidor = await this.obtenerUsuario(entityManager, dto.repartidor_id);
        pedido.repartidor = repartidor;
      }

      if (dto.estado && dto.estado !== pedido.estado) {
        if (dto.estado === 'cancelado') {
          await Promise.all(
            pedido.detalles.map((detalle) =>
              this.ajustarStock(
                detalle.producto.id,
                detalle.cantidad,
                entityManager,
                false,
              ),
            ),
          );
          await this.revertirCupon(pedido, entityManager);
        }
        pedido.estado = dto.estado;
      }

      if (pedido.tipo_entrega === 'domicilio') {
        if (dto.zona_id) {
          const zona = await this.obtenerZona(entityManager, dto.zona_id);
          pedido.costo_envio = zona.costo_envio;
        }

      } else {

        pedido.costo_envio = 0;
      }
      if (dto.cambios?.length) {
        await this.actualizarDetallesPedido(pedido, dto.cambios, entityManager);
        const pedidoRecargado = await entityManager.findOne(Pedido, {
          where: { id: pedido.id },
          relations: ['detalles', 'detalles.producto'],
        });
        if (pedidoRecargado) pedido.detalles = pedidoRecargado.detalles;
      }
      const total_original = (pedido.detalles || []).reduce(
        (sum, d) => sum + d.precio_unitario_congelado * d.cantidad,
        0,
      );

      const totalesDesdeDetalles = await this.calcularTotalesBase(
        total_original,
        pedido.tipo_entrega,
        null,
        pedido.cupon?.codigo,
      );

      totalesDesdeDetalles.costo_envio = Number(pedido.costo_envio);
      totalesDesdeDetalles.total_final =
        Number(totalesDesdeDetalles.total_con_descuento) +
        totalesDesdeDetalles.costo_envio;

      pedido.total_original = totalesDesdeDetalles.total_original;
      pedido.total_con_descuento = totalesDesdeDetalles.total_con_descuento;
      pedido.total_final = totalesDesdeDetalles.total_final;
      pedido.costo_envio = totalesDesdeDetalles.costo_envio;
      if (dto.codigo_cupon !== undefined) {
        await this.actualizarCuponPedido(
          pedido,
          dto.codigo_cupon,
          entityManager,
        );
      }
      const totalCarrito = pedido.detalles.reduce(
        (sum, d) => sum + d.cantidad * d.precio_unitario_congelado,
        0,
      );
      if (dto.fecha_entrega) {
        pedido.fecha_entrega = this.calcularFechaEntrega(
          pedido.tipo_entrega,
          totalCarrito,
          dto.fecha_entrega,
        );
      }
      await entityManager.save(pedido);
      return {
        pedido_id: pedido.id,
        cliente_id: pedido.cliente.id,
        direccion: pedido.direccion_envio,
        notas: pedido.notas,
        longitud: pedido.longitud,
        latitud: pedido.latitud,
        estado: pedido.estado,
        tipo_entrega: pedido.tipo_entrega,
        metodo_pago: pedido.metodo_pago,
        fecha_entrega: pedido.fecha_entrega,
        total_original: pedido.total_original,
        total_con_descuento: pedido.total_con_descuento,
        descuento_aplicado: pedido.total_original - pedido.total_con_descuento,
        costo_envio: pedido.costo_envio,
        total: pedido.total_final,
        detalles: this.mapDetalles(pedido.detalles),
      };
    });
  }

  async cancelarPedido(id: number, motivo: string = 'Cancelación por usuario') {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedidoConDetalles(id, entityManager);
      if (pedido.estado !== 'pendiente' && pedido.estado !== 'en_camino')
        throw new BadRequestException(
          'Solo se pueden cancelar pedidos pendientes o en camino',
        );

      await this.devolucionService.create({
        pedido_id: pedido.id,
        motivo: motivo,
        estadoStockDevuelto: 'buen_estado',
      });

      pedido.estado = 'cancelado';

      await this.revertirCupon(pedido, entityManager);
      return pedido;
    });
  }

  async tomarPedido(pedidoId: number, repartidorId: number) {
    this.validarHorarioPedido();
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const res = await entityManager
        .createQueryBuilder()
        .update(Pedido)
        .set({ repartidor: { id: repartidorId }, estado: 'en_camino' })
        .where('id = :id AND estado = :estado AND repartidor IS NULL', {
          id: pedidoId,
          estado: 'pendiente',
        })
        .execute();
      if (res.affected === 0) {
        throw new BadRequestException(
          'El pedido ya fue tomado por otro repartidor o no existe',
        );
      }
      const pedidoActualizado = await entityManager.findOne(Pedido, {
        where: { id: pedidoId },
        relations: ['cliente', 'repartidor', 'detalles', 'detalles.producto'],
      });
      if (!pedidoActualizado) {
        throw new NotFoundException(
          'Pedido no encontrado después de la actualización',
        );
      }
      return pedidoActualizado;
    });
  }

  async marcarComoEntregado(pedidoId: number, repartidorId: number) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const pedido = await this.obtenerPedido(pedidoId, entityManager);
      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }
      if (!pedido.repartidor || pedido.repartidor.id !== repartidorId) {
        throw new BadRequestException(
          'Este pedido no está asignado a este repartidor',
        );
      }
      if (pedido.estado !== 'en_camino') {
        throw new BadRequestException(
          'Solo se pueden entregar pedidos en camino',
        );
      }
      pedido.estado = 'entregado';
      return entityManager.save(pedido);
    });
  }

  async finalizarRetiroEnTienda(pedidoId: number) {
    return this.dataSource.transaction(async (manager: EntityManager) => {
      const pedido = await this.obtenerPedidoConDetalles(pedidoId, manager);
      if (
        pedido.estado !== 'pendiente' ||
        pedido.tipo_entrega !== 'retiro_tienda'
      ) {
        throw new BadRequestException('No se puede finalizar este pedido');
      }
      pedido.estado = 'entregado';
      return manager.save(pedido);
    });
  }

  async validarCupon(codigo: string, usuarioId: number) {
    const carrito = await this.obtenerCarrito(usuarioId);
    const total_original = this.calcularTotalCarrito(carrito);
    const descuentoInfo = await this.cuponService.mostrardescuentoaplicado(
      codigo,
      total_original,
    );
    return {
      total_original: total_original,
      total_con_descuento: descuentoInfo.total_con_descuento,
      descuento_aplicado: descuentoInfo.descuento_aplicado,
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
      if (
        pedido.fecha_entrega &&
        pedido.fecha_entrega < ahora
      ) {
        await this.cancelarPedido(pedido.id);
        console.log(`Pedido ${pedido.id} anulado por no ser recogido a tiempo`);
      }
    }
  }

  private async aplicarCupon(
    codigo: string,
    total: number,
    entityManager: EntityManager,
  ) {
    const descuentoInfo = await this.cuponService.mostrardescuentoaplicado(
      codigo,
      total,
    );
    if (!descuentoInfo.cupon) throw new BadRequestException('Cupón no válido');
    const res = await entityManager
      .createQueryBuilder()
      .update(Cupon_Descuento)
      .set({ usos_disponibles: () => 'usos_disponibles - 1' })
      .where('id = :id AND usos_disponibles > 0', {
        id: descuentoInfo.cupon.id,
      })
      .execute();
    if (res.affected === 0)
      throw new BadRequestException('El cupón ya no tiene usos disponibles');

    return descuentoInfo;
  }

  private async revertirCupon(pedido: Pedido, entityManager: EntityManager) {
    if (pedido.cupon) {
      await entityManager
        .createQueryBuilder()
        .update(Cupon_Descuento)
        .set({ usos_disponibles: () => 'usos_disponibles + 1' })
        .where('id = :id', { id: pedido.cupon.id })
        .execute();
      pedido.cupon = null;
    }
  }

  private async actualizarCuponPedido(
    pedido: Pedido,
    codigo_cupon: string | null | undefined,
    entityManager: EntityManager,
  ) {
    if (codigo_cupon == null) {
      if (pedido.cupon) {
        await this.revertirCupon(pedido, entityManager);
        pedido.total_con_descuento = pedido.total_original;
      }
    } else {
      try {
        const descuentoInfo = await this.aplicarCupon(
          codigo_cupon,
          pedido.total_original,
          entityManager,
        );
        pedido.cupon = descuentoInfo.cupon;
        pedido.total_con_descuento = descuentoInfo.total_con_descuento;
      } catch (error) {
        throw new BadRequestException(error.message || 'Error aplicando cupón');
      }
    }
    pedido.total_final =
      pedido.total_con_descuento + (pedido.costo_envio || 0);
  }

  private async crearDetallesPedido(
    carrito: Carrito_Compra,
    pedido: Pedido,
    entityManager: EntityManager,
  ) {
    const detalles = carrito.detalles.map((item) =>
      entityManager.create(Detalle_Pedido, {
        pedido,
        producto: item.producto,
        cantidad: item.cantidad,
        precio_unitario_congelado: item.producto.precio,
        pedido_id: pedido.id,
        producto_id: item.producto.id,
      }),
    );
    await Promise.all(
      carrito.detalles.map((item) =>
        this.ajustarStock(item.producto.id, item.cantidad, entityManager, true),
      ),
    );
    const detallesGuardados = await entityManager.save(detalles);

    return detallesGuardados.map((d) => ({
      producto_id: d.producto_id,
      nombre: d.producto.nombre,
      cantidad: d.cantidad,
      precio_unitario_congelado: Number(d.precio_unitario_congelado),
    }));
  }

  private async actualizarDetalleProducto(
    detalle: Detalle_Pedido,
    nuevaCantidad: number,
    entityManager: EntityManager,
  ) {
    const producto = detalle.producto;
    if (nuevaCantidad > 0) {
      // Devolver stock de la cantidad anterior antes de actualizar
      await this.ajustarStock(
        producto.id,
        detalle.cantidad,
        entityManager,
        false,
      );

      const productoActualizado = await entityManager.findOne(Producto, {
        where: { id: producto.id },
      });
      if (!productoActualizado)
        throw new NotFoundException(
          `Producto con id ${producto.id} no encontrado`,
        );
      if (productoActualizado.stock < nuevaCantidad)
        throw new BadRequestException(
          `Stock insuficiente para ${producto.nombre}`,
        );

      detalle.cantidad = nuevaCantidad;
      detalle.precio_unitario_congelado = producto.precio;
      await entityManager.save(detalle);

      await this.ajustarStock(producto.id, nuevaCantidad, entityManager, true);
    } else {
      // Si la cantidad es 0 → eliminar producto y devolver stock
      await this.ajustarStock(
        producto.id,
        detalle.cantidad,
        entityManager,
        false,
      );
      await entityManager.delete(Detalle_Pedido, {
        pedido_id: detalle.pedido_id,
        producto_id: detalle.producto_id,
      });
    }
  }

  private async actualizarDetallesPedido(
    pedido: Pedido,
    cambios: any[],
    entityManager: EntityManager,
  ) {
    // Identificar items que fueron eliminados (están en pedido.detalles pero no en cambios)
    const productosEnCambios = new Set(cambios.map((c) => c.producto_id));
    const detallesAEliminar = pedido.detalles.filter(
      (d) => !productosEnCambios.has(d.producto.id),
    );

    for (const detalle of detallesAEliminar) {
      await this.actualizarDetalleProducto(detalle, 0, entityManager);
    }

    for (const cambio of cambios) {
      const detalleExistente = pedido.detalles.find(
        (d) => d.producto.id === cambio.producto_id,
      );
      const nuevaCantidad = cambio.cantidad;

      if (detalleExistente) {
        await this.actualizarDetalleProducto(
          detalleExistente,
          nuevaCantidad,
          entityManager,
        );
        if (nuevaCantidad <= 0) {
          pedido.detalles = pedido.detalles.filter(
            (d) => d.producto.id !== cambio.producto_id,
          );
        }
      } else {
        if (nuevaCantidad > 0) {
          // Agregar producto nuevo
          const producto = await entityManager.findOne(Producto, {
            where: { id: cambio.producto_id },
          });
          if (!producto)
            throw new NotFoundException(
              `Producto con id ${cambio.producto_id} no encontrado`,
            );
          if (producto.stock < nuevaCantidad)
            throw new BadRequestException(
              `Stock insuficiente para ${producto.nombre}`,
            );

          const nuevoDetalle = entityManager.create(Detalle_Pedido, {
            pedido,
            producto,
            cantidad: nuevaCantidad,
            precio_unitario_congelado: producto.precio,
            pedido_id: pedido.id,
            producto_id: producto.id,
          });

          await entityManager.save(nuevoDetalle);
          await this.ajustarStock(
            producto.id,
            nuevaCantidad,
            entityManager,
            true,
          );
          pedido.detalles.push(nuevoDetalle as any);
        }
      }
    }
  }

  private async calcularTotalesBase(
    total_original: number,
    tipo_entrega: string,
    zona?: Zona_Geografica | null,
    codigo_cupon?: string,
  ) {
    let descuento_aplicado = 0;
    let total_con_descuento = total_original;
    if (codigo_cupon) {
      const descuentoInfo = await this.cuponService.mostrardescuentoaplicado(
        codigo_cupon,
        total_original,
      );
      total_con_descuento = descuentoInfo.total_con_descuento;
      descuento_aplicado = descuentoInfo.descuento_aplicado;
    }
    const costo_envio =
      tipo_entrega === 'domicilio' ? Number(zona?.costo_envio ?? 0) : 0;
    const total_final = Number(total_con_descuento) + costo_envio;
    return {
      total_original,
      descuento_aplicado,
      total_con_descuento,
      costo_envio,
      total_final,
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
        throw new BadRequestException(
          `Stock insuficiente para ${item.producto.nombre}`,
        );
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

  private calcularFechaEntrega(
    tipo_entrega: string,
    totalCarrito: number,
    fechaSolicitada?: Date,
  ): Date {
    const HORA_APERTURA = 8;
    const HORA_CIERRE = 22;
    const MINUTOS_MINIMOS_RETIRO = 60;
    const TIMEZONE = 'America/La_Paz';
    const ahora = new Date(
      new Date().toLocaleString('en-US', { timeZone: TIMEZONE }),
    );
    let fecha_entrega: Date = new Date(ahora);

    if (tipo_entrega === 'retiro_tienda') {
      const horaCierre = new Date(ahora);
      horaCierre.setHours(HORA_CIERRE, 0, 0, 0);

      if (fechaSolicitada) {
        const fecha = new Date(fechaSolicitada);
        if (isNaN(fecha.getTime())) {
          throw new BadRequestException('Fecha de entrega inválida');
        }
        const fechaMax = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000);
        if (fecha < ahora || fecha > fechaMax) {
          throw new BadRequestException(
            'Fecha de retiro programada inválida. Debe estar dentro de los próximos 7 días.',
          );
        }
        const horaSolicitada = fecha.getHours();
        if (horaSolicitada < HORA_APERTURA || horaSolicitada >= HORA_CIERRE) {
          throw new BadRequestException(
            `El retiro programado debe estar entre las ${HORA_APERTURA}:00 y ${HORA_CIERRE}:00 (hora Bolivia).`,
          );
        }
        fecha_entrega = fecha;
      } else {
        const minutosRestantes = (horaCierre.getTime() - ahora.getTime()) / 60000;
        if (minutosRestantes < MINUTOS_MINIMOS_RETIRO && false) {
          throw new BadRequestException(
            `No puedes pedir retiro en tienda. Solo quedan ${Math.floor(minutosRestantes)} minutos antes del cierre.`,
          );
        }
        // Entrega = ahora + 60 min, pero no pasa la hora de cierre
        fecha_entrega = new Date(
          Math.min(
            ahora.getTime() + MINUTOS_MINIMOS_RETIRO * 60000,
            horaCierre.getTime(),
          ),
        );
      }
    } else {
      if (tipo_entrega === 'domicilio') {
        if (totalCarrito < 500 && fechaSolicitada) {
          throw new BadRequestException(
            'No se puede programar la entrega. El monto mínimo para programar pedido a domicilio es 500.',
          );
        }
        if (!fechaSolicitada || totalCarrito < 500) {
          fecha_entrega = new Date(ahora);
        } else {
          // Validación de fecha programada
          const fecha = new Date(fechaSolicitada);
          if (isNaN(fecha.getTime())) {
            throw new BadRequestException('Fecha de entrega inválida');
          }
          const fechaMax = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000); // +7 días
          if (fecha < ahora || fecha > fechaMax) {
            throw new BadRequestException(
              'Fecha de entrega programada inválida. Debe estar dentro de los próximos 7 días.',
            );
          }
          const horaSolicitada = fecha.getHours();
          if (horaSolicitada < HORA_APERTURA || horaSolicitada >= HORA_CIERRE) {
            throw new BadRequestException(
              `La entrega programada debe estar entre las ${HORA_APERTURA}:00 y ${HORA_CIERRE}:00 (hora Bolivia).`,
            );
          }
          fecha_entrega = fecha;
        }
      } else {
        throw new BadRequestException('Tipo de entrega no válido');
      }
    }
    return fecha_entrega;
  }

  private validarHorarioPedido() {
    const ahora = new Date();
    // Convertimos la hora actual del servidor a hora Bolivia (GMT-4)
    const boliviaTime = new Date(
      ahora.toLocaleString('en-US', { timeZone: 'America/La_Paz' }),
    );
    const hora = boliviaTime.getHours();
    const minuto = boliviaTime.getMinutes();
    const HORA_INICIO = 8; // 08:00 AM
    const HORA_FIN = 22; // 10:00 PM
    if (hora < HORA_INICIO) {
      throw new BadRequestException(
        'Los pedidos solo pueden realizarse entre las 08:00 y 22:00 (hora Bolivia)',
      );
    }
    if (hora > HORA_FIN || (hora === HORA_FIN && minuto > 0)) {
      throw new BadRequestException(
        'Los pedidos solo pueden realizarse entre las 08:00 y 22:00 (hora Bolivia)',
      );
    }
  }

  private async ajustarStock(
    productoId: number,
    cantidad: number,
    entityManager: EntityManager,
    esRestar = true,
  ) {
    await entityManager
      .createQueryBuilder()
      .update(Producto)
      .set({ stock: () => `stock ${esRestar ? '-' : '+'} ${cantidad}` })
      .where('id = :id', { id: productoId })
      .execute();
  }

  private async obtenerUsuario(manager: EntityManager, id: number) {
    const usuario = await manager.findOne(Usuario, { where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  private async obtenerPedidoConDetalles(id: number, manager: EntityManager) {
    const pedido = await manager.findOne(Pedido, {
      where: { id },
      relations: ['cliente', 'cupon', 'detalles', 'detalles.producto'],
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  private async obtenerPedido(id: number, manager: EntityManager) {
    const pedido = await manager.findOne(Pedido, {
      where: { id },
      relations: ['repartidor'],
    });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  private async obtenerZona(manager: EntityManager, id: number) {
    const zona = await manager.findOne(Zona_Geografica, { where: { id } });
    if (!zona) throw new NotFoundException('Zona geográfica no encontrada');
    return zona;
  }

  private mapDetalles(detalles: Detalle_Pedido[]) {
    return detalles.map((d) => ({
      producto_id: d.producto.id,
      nombre: d.producto.nombre,
      cantidad: d.cantidad,
      precio_unitario_congelado: Number(d.precio_unitario_congelado),
    }));
  }
}
