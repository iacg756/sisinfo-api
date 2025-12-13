import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { VentaPos } from './entity/VentaPos.entity';
import { DetalleVentaPos } from 'src/DetalleVentaPos/entity/DetalleVentaPos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { CreateVentaPosDto } from './entity/dto/CreateVentaPos.dto';
import { UpdateVentaPosDto } from './entity/dto/UpdateVentaPos.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class VentaPosService {
  constructor(
    @InjectRepository(VentaPos)
    private ventaPosRepository: Repository<VentaPos>,
    @InjectRepository(DetalleVentaPos)
    private detalleVentaPosRepository: Repository<DetalleVentaPos>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) { }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.ventaPosRepository, {
      query,
      allowedSearchableFields: ['id', 'vendedor.nombre'],
      relations: ['vendedor', 'detalles', 'detalles.producto'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async getAll() {
    const found = await this.ventaPosRepository.find({
      relations: ['vendedor', 'detalles', 'detalles.producto'],
    });
    return found;
  }

  async create(body: CreateVentaPosDto) {
    return this.dataSource.transaction(async (entityManager: EntityManager) => {
      const vendedor = await entityManager.findOneBy(Usuario, {
        id: body.vendedor_id,
      });
      if (!vendedor) {
        throw new NotFoundException(
          `vendedor con ID ${body.vendedor_id} no encontrado`,
        );
      }

      const nuevaVenta = entityManager.create(VentaPos, {
        vendedor: vendedor,
        total: 0,
      });
      const ventaGuardada = await entityManager.save(nuevaVenta);

      let totalCalculado = 0;
      const detallesAGuardar: DetalleVentaPos[] = [];

      for (const detalleDto of body.detalles) {
        const producto = await entityManager.findOneBy(Producto, {
          id: detalleDto.producto_id,
        });
        if (!producto) {
          throw new NotFoundException(
            `Producto con ID ${detalleDto.producto_id} no encontrado`,
          );
        }

        if (producto.stock < detalleDto.cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para "${producto.nombre}". Stock actual: ${producto.stock}`,
          );
        }
        producto.stock -= detalleDto.cantidad;
        await entityManager.save(producto);

        const precioCongelado = producto.precio;
        totalCalculado += precioCongelado * detalleDto.cantidad;

        const nuevoDetalle = entityManager.create(DetalleVentaPos, {
          ventaPos: ventaGuardada,
          producto: producto,
          cantidad: detalleDto.cantidad,
          precioUnitarioCongelado: precioCongelado,
          ventaPosId: ventaGuardada.id,
          productoId: producto.id,
        });
        detallesAGuardar.push(nuevoDetalle);
      }

      await entityManager.save(detallesAGuardar);

      ventaGuardada.total = totalCalculado;
      await entityManager.save(ventaGuardada);

      return { ...ventaGuardada, detalles: detallesAGuardar };
    });
  }

  async delete(id: number) {
    const result = await this.ventaPosRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Venta POS con ID ${id} no encontrada`);
    }
    return result;
  }

  async getOne(id: number) {
    const foundById = await this.ventaPosRepository.findOne({
      where: { id },
      relations: ['vendedor', 'detalles', 'detalles.producto'],
    });
    if (!foundById) throw new NotFoundException(`Venta POS no encontrada`);
    return foundById;
  }

  async searchByName(search: string) {
    const vendedor = await this.ventaPosRepository
      .createQueryBuilder('venta_pos')
      .leftJoinAndSelect('venta_pos.vendedor', 'vendedor')
      .leftJoinAndSelect('venta_pos.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .where('LOWER(vendedor.nombre) LIKE :name', {
        name: `%${search.toLowerCase()}%`,
      })
      .getMany();

    if (vendedor.length === 0) {
      throw new NotFoundException(
        `No se encontró ninguna venta POS con un vendedor que contenga ${search}`,
      );
    }
    return vendedor;
  }

  async update(id: number, body: UpdateVentaPosDto) {
    const venta = await this.getOne(id);

    if (body.vendedor_id) {
      const vendedor = await this.usuarioRepository.findOneBy({
        id: body.vendedor_id,
      });
      if (!vendedor)
        throw new NotFoundException(
          `vendedor con ID ${body.vendedor_id} no encontrado`,
        );
      venta.vendedor = vendedor;
    }

    await this.ventaPosRepository.save(venta);
    return this.getOne(id);
  }

  async reporteCompletoVentas() {
    const ventas = await this.ventaPosRepository.find({
      relations: ['vendedor', 'detalles'],
    });

    const detalle = ventas.map((venta) => {
      const cantidad_items = venta.detalles 
        ? venta.detalles.reduce((acc, d) => acc + d.cantidad, 0) 
        : 0;

      return {
        id: venta.id,
        fecha: venta.creadoEn,
        vendedor: venta.vendedor ? venta.vendedor.nombre : 'Sin Vendedor',
        total: Number(venta.total),
        estado: venta.estado,
        cantidad_items: cantidad_items,
      };
    });

    const resumen = {
      total_ventas: ventas.length,
      total_ingresos: detalle
        .filter(v => v.estado === 'completada')
        .reduce((acc, v) => acc + v.total, 0),
      ventas_por_estado: detalle.reduce((acc, v) => {
        acc[v.estado] = (acc[v.estado] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      ventas_por_vendedor: detalle.reduce((acc, v) => {
        acc[v.vendedor] = (acc[v.vendedor] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      promedio_venta: ventas.length > 0 
        ? detalle.reduce((acc, v) => acc + v.total, 0) / ventas.length 
        : 0
    };

    return {
      resumen,
      detalle,
    };
  }
}
