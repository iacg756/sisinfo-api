import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Venta_POS } from './entity/venta_pos.entity';
import { Detalle_Venta_POS } from 'src/detalle_venta_pos/entity/detalle_venta_pos.entity';
import { Producto } from 'src/producto/entity/producto.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { CreateVentaPosDto } from './dto/create-venta-pos.dto';

@Injectable()
export class VentaPosService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Venta_POS)
    private ventaPosRepository: Repository<Venta_POS>,
    @InjectRepository(Detalle_Venta_POS)
    private detalleVentaPosRepository: Repository<Detalle_Venta_POS>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async create(dto: CreateVentaPosDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const vendedor = await queryRunner.manager.findOneBy(Usuario, {
        id: dto.vendedor_id,
      });
      if (!vendedor) {
        throw new NotFoundException(
          `Vendedor con ID ${dto.vendedor_id} no encontrado`,
        );
      }

      const nuevaVenta = this.ventaPosRepository.create({
        vendedor: vendedor,
        total: 0,
      });
      const ventaGuardada = await queryRunner.manager.save(nuevaVenta);

      let totalCalculado = 0;
      const detallesAGuardar: Detalle_Venta_POS[] = [];

      for (const detalleDto of dto.detalles) {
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

  async getAll() {
    return this.ventaPosRepository.find({
      relations: ['vendedor', 'detalles', 'detalles.producto'],
    });
  }

  async getOne(id: number) {
    const venta = await this.ventaPosRepository.findOne({
      where: { id },
      relations: ['vendedor', 'detalles', 'detalles.producto'],
    });
    if (!venta) {
      throw new NotFoundException(`Venta POS con ID ${id} no encontrada`);
    }
    return venta;
  }
}