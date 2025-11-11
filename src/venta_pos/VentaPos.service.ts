import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Venta_POS } from './entity/VentaPos.entity';
import { Detalle_Venta_POS } from 'src/detalle_venta_pos/entity/detalle_venta_pos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { CreateVentaPosDto } from './entity/dto/CreateVentaPos.dto';
import { UpdateVentaPosDto } from './entity/dto/UpdateVentaPos.dto';

@Injectable()
export class VentaPosService {
  constructor(
    @InjectRepository(Venta_POS)
    private ventaPosRepository: Repository<Venta_POS>,
    @InjectRepository(Detalle_Venta_POS)
    private detalleVentaPosRepository: Repository<Detalle_Venta_POS>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) {}

  async getAll() {
    const found = await this.ventaPosRepository.find({
      relations: ['vendedor', 'detalles', 'detalles.producto'],
    });
    return found;
  }

  async create(body: CreateVentaPosDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const vendedor = await queryRunner.manager.findOneBy(Usuario, {
        id: body.vendedor_id,
      });
      if (!vendedor) {
        throw new NotFoundException(
          `Vendedor con ID ${body.vendedor_id} no encontrado`,
        );
      }

      const nuevaVenta = this.ventaPosRepository.create({
        vendedor: vendedor,
        total: 0,
      });
      const ventaGuardada = await queryRunner.manager.save(nuevaVenta);

      let totalCalculado = 0;
      const detallesAGuardar: Detalle_Venta_POS[] = [];

      for (const detalleDto of body.detalles) {
        const producto = await queryRunner.manager.findOneBy(Producto, {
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
        await queryRunner.manager.save(producto);

        const precioCongelado = producto.precio;
        totalCalculado += precioCongelado * detalleDto.cantidad;

        const nuevoDetalle = this.detalleVentaPosRepository.create({
          ventaPos: ventaGuardada,
          producto: producto,
          cantidad: detalleDto.cantidad,
          precioUnitarioCongelado: precioCongelado,
          ventaPosId: ventaGuardada.id,
          productoId: producto.id,
        });
        detallesAGuardar.push(nuevoDetalle);
      }

      await queryRunner.manager.save(detallesAGuardar);

      ventaGuardada.total = totalCalculado;
      await queryRunner.manager.save(ventaGuardada);

      await queryRunner.commitTransaction();
      return { ...ventaGuardada, detalles: detallesAGuardar };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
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
    const ventas = await this.ventaPosRepository
      .createQueryBuilder('venta_pos')
      .leftJoinAndSelect('venta_pos.vendedor', 'vendedor')
      .leftJoinAndSelect('venta_pos.detalles', 'detalles')
      .leftJoinAndSelect('detalles.producto', 'producto')
      .where('LOWER(vendedor.nombre) LIKE :name', {
        name: `%${search.toLowerCase()}%`,
      })
      .getMany();

    if (ventas.length === 0) {
      throw new NotFoundException(
        `No se encontró ninguna venta POS con un vendedor que contenga ${search}`,
      );
    }
    return ventas;
  }

  async update(id: number, body: UpdateVentaPosDto) {
    const venta = await this.getOne(id);

    if (body.vendedor_id) {
      const vendedor = await this.usuarioRepository.findOneBy({
        id: body.vendedor_id,
      });
      if (!vendedor)
        throw new NotFoundException(
          `Vendedor con ID ${body.vendedor_id} no encontrado`,
        );
      venta.vendedor = vendedor;
    }

    await this.ventaPosRepository.save(venta);
    return this.getOne(id)
  }
}