import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Carrito_Compra } from './entity/carrito_compra.entity';
import { Detalle_Carrito } from '../detalle_carrito/entity/detalle_carrito.entity';
import { Producto } from '../producto/entity/producto.entity';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class CarritoCompraService {
  constructor(
    @InjectRepository(Carrito_Compra)
    private carritoRepository: Repository<Carrito_Compra>,
    @InjectRepository(Detalle_Carrito)
    private detalleRepository: Repository<Detalle_Carrito>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.carritoRepository, {
      query,
      allowedSearchableFields: ['id', 'usuario.nombre'],
      relations: ['detalles',"usuario_id", 'detalles.producto',"detalles.carrito"],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async createCarritoParaUsuario(usuario: any): Promise<Carrito_Compra>  {
    const nuevoCarrito = this.carritoRepository.create({ usuario_id: usuario });
    return this.carritoRepository.save(nuevoCarrito);
  }

  async getCarritoByUsuario(usuarioId: number): Promise<Carrito_Compra>  {
    const carrito = await this.carritoRepository.findOne({
      where: { usuario_id: { id: usuarioId } },
      relations: ['detalles', 'detalles.producto'],
    });

    if (!carrito) {
      throw new NotFoundException('Carrito no encontrado');
    }
    return carrito;
  }

  async addProductoToCarrito(
    usuarioId: number,
    productoId: number,
    cantidad: number,
  ) : Promise<Detalle_Carrito> {
    const carrito = await this.findCarritoByUsuario(usuarioId);
    const producto = await this.productoRepository.findOneBy({ id: productoId });

    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }

    let item = await this.detalleRepository.findOne({
      where: {
        carrito: { id: carrito.id },
        producto: { id: productoId },
      },
    });

    if (item) {
      item.cantidad += cantidad;
    } else {
      item = this.detalleRepository.create({
        carrito: carrito,
        producto: producto,
        cantidad: cantidad,
      });
    }

    return this.detalleRepository.save(item);
  }

  async updateCantidadProducto(
    usuarioId: number,
    detalleId: number,
    nuevaCantidad: number,
  ) : Promise<Detalle_Carrito> {
    const item = await this.validateDetalleCarrito(usuarioId, detalleId);

    if (nuevaCantidad <= 0) {
      return this.detalleRepository.remove(item);
    } else {
      item.cantidad = nuevaCantidad;
      return this.detalleRepository.save(item);
    }
  }

  async removeProducto(usuarioId: number, detalleId: number) : Promise<Detalle_Carrito> {
    const item = await this.validateDetalleCarrito(usuarioId, detalleId);
    return this.detalleRepository.remove(item);
  }

  async clearCarrito(usuarioId: number) {
    const carrito = await this.findCarritoByUsuario(usuarioId);
    return this.detalleRepository.delete({ carrito: { id: carrito.id } });
  }

  private async findCarritoByUsuario(usuarioId: number) {
    const carrito = await this.carritoRepository.findOneBy({
      usuario_id: { id: usuarioId },
    });
    if (!carrito) {
      throw new NotFoundException('Carrito no encontrado');
    }
    return carrito;
  }

  private async validateDetalleCarrito(usuarioId: number, detalleId: number) {
    const item = await this.detalleRepository.findOne({
      where: {
        id: detalleId,
        carrito: { usuario_id: { id: usuarioId } },
      },
    });
    if (!item) {
      throw new NotFoundException('Item del carrito no encontrado');
    }
    return item;
  }
}