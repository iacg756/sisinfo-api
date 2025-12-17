import { Orden_Compra } from './entity/orden_compra.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proveedor } from '../proveedor/entity/proveedor.entity';
import { CreateOrdenCompra } from './entity/dtos/CreateOrdenCompra.dto';
import { NotFoundException } from '@nestjs/common';
import { Detalle_Orden_Compra } from 'src/detalle_orden_compra/entity/detalle_orden_compra.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class OrdenCompraService {
  constructor(
    @InjectRepository(Orden_Compra)
    private readonly ordenCompraRepository: Repository<Orden_Compra>,
    @InjectRepository(Proveedor)
    private readonly proveedorRepository: Repository<Proveedor>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    @InjectRepository(Detalle_Orden_Compra)
    private readonly detalleRepository: Repository<Detalle_Orden_Compra>,
  ) { }

  async create(body: CreateOrdenCompra) {
    const proveedor = await this.proveedorRepository.findOneBy({
      id: body.proveedor_id,
    });
    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');

    const nuevaOrden = this.ordenCompraRepository.create({
      proveedor: proveedor,
      estado: 'pendiente',
    });

    const ordenGuardada = await this.ordenCompraRepository.save(nuevaOrden);
    const detalles: Detalle_Orden_Compra[] = [];

    for (const detalle of body.detalles) {
      const producto = await this.productoRepository.findOneBy({
        id: detalle.productoId,
      });
      if (!producto)
        throw new NotFoundException(
          `Producto ${detalle.productoId} no encontrado`,
        );

      const nuevoDetalle = this.detalleRepository.create({
        ordenCompra: ordenGuardada,
        producto: producto,
        cantidadSolicitada: detalle.cantidad,
      });
      detalles.push(nuevoDetalle);
    }
    await this.detalleRepository.save(detalles);

    return await this.ordenCompraRepository.findOne({
      where: { id: ordenGuardada.id },
      relations: ['proveedor', 'detalles', 'detalles.producto'],
    });
  }

  async delete(id: number) {
    const ordenCompra = await this.ordenCompraRepository.findOne({
      where: { id },
      relations: ['detalles'],
    });

    if (!ordenCompra)
      throw new NotFoundException('Orden de compra no encontrada');

    if (ordenCompra.detalles && ordenCompra.detalles.length > 0) {
      await this.detalleRepository.remove(ordenCompra.detalles);
    }
    return await this.ordenCompraRepository.remove(ordenCompra);
  }

  async getOrdenCompra(id: number) {
    const ordenCompra = await this.ordenCompraRepository.findOne({
      where: { id },
      relations: ['proveedor', 'detalles', 'detalles.producto'],
    });

    if (!ordenCompra)
      throw new NotFoundException('Orden de compra no encontrada');
    return ordenCompra;
  }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.ordenCompraRepository, {
      query,
      allowedSearchableFields: ['id', 'proveedor.nombre', 'valor'],
      relations: ['proveedor', 'detalles', 'detalles.producto'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }
  async updateOrdenCompraRecibido(id: number) {
    const orden_Compra = await this.ordenCompraRepository.findOneBy({ id });
    if (!orden_Compra) throw new NotFoundException('Orden de compra no encontrada');
    orden_Compra.estado = "recibido";
    await this.ordenCompraRepository.save(orden_Compra);
    return orden_Compra;
  }

  async obtenerReporte(proveedorId?: number, ordenId?: number) {
    let query = this.ordenCompraRepository
      .createQueryBuilder('orden')
      .leftJoinAndSelect('orden.proveedor', 'proveedor')
      .leftJoinAndSelect('orden.detalles', 'detalle')
      .leftJoinAndSelect('detalle.producto', 'producto');
    if (proveedorId) {
      query = query.andWhere('proveedor.id = :proveedorId', { proveedorId });
    }
    if (ordenId) {
      query = query.andWhere('orden.id = :ordenId', { ordenId });
    }
    const ordenes = await query.getMany();

    return ordenes;
  }

  async obtenerResumenProveedores() {
    const resumen = await this.ordenCompraRepository
      .createQueryBuilder('orden')
      .leftJoin('orden.proveedor', 'proveedor')
      .leftJoin('orden.detalles', 'detalle')
      .leftJoin('detalle.producto', 'producto')
      .select('proveedor.id', 'proveedorId')
      .addSelect('proveedor.nombre', 'proveedorNombre')
      .addSelect('COUNT(DISTINCT orden.id)', 'totalOrdenes')
      .addSelect(
        "COUNT(DISTINCT CASE WHEN orden.estado = 'pendiente' THEN orden.id END)",
        'ordenesPendientes',
      )
      .addSelect(
        "COUNT(DISTINCT CASE WHEN orden.estado = 'recibido' THEN orden.id END)",
        'ordenesRecibidas',
      )
      .addSelect(
        'COALESCE(SUM(detalle.cantidadSolicitada * producto.precio), 0)',
        'totalMontoEstimado',
      )
      .groupBy('proveedor.id')
      .addGroupBy('proveedor.nombre')
      .getRawMany();

    return resumen;
  }

}
