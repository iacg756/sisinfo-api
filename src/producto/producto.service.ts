import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entity/producto.entity';
import { CreateProducto } from './entity/dtos/CreateProducto.dto';
import { Categoria } from 'src/categoria/entity/categoria.entity';
import { UpdateProducto } from './entity/dtos/UpdateProducto.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { PaginationResult } from '../common/interface/paginationResult.interface';
import { paginate } from '../common/helpers/pagination.helper';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
  ) {}

  async findAllPaginated(
    query: PaginationQueryDto,
  ): Promise<PaginationResult<Producto>> {
    return paginate<Producto>(this.productoRepository, {
      query: query,
      searchableFields: ['nombre', 'descripcion', 'codigo'],
    });
  }
  async getAll() {
    const found = await this.productoRepository.find();
    return found;
  }

  async create(body: CreateProducto) {
    const categoria = await this.categoriaRepository.findOneBy({
      id: body.categoriaId,
    });

    if (!categoria) throw new NotFoundException('Categoria inexistente');

    const newProducto = this.productoRepository.create({
      nombre: body.nombre,
      precio: body.precio,
      descripcion: body.descripcion,
      codigo: body.codigo,
      categoria: categoria,
      estado_disponibilidad: body.estado_disponibilidad,
      stock: body.stock,
      umbral_minimo: body.umbral_minimo,
    });

    return await this.productoRepository.save(newProducto);
  }

  async delete(id: number) {
    return await this.productoRepository.delete(id);
  }

  async getOne(id: number) {
    const foundById = await this.productoRepository.findOneBy({ id });
    if (!foundById) throw new NotFoundException(`Producto no encontrado`);
    return foundById;
  }

  async searchByName(search: string) {
    const productos = await this.productoRepository
      .createQueryBuilder('producto')
      .where('LOWER(producto.nombre) LIKE :name', {
        name: `%${search.toLowerCase()}%`,
      })
      .getMany();

    if (productos.length == 0) {
      throw new NotFoundException(
        `No se encontró ningun producto con nombre que contenga ${search}`,
      );
    }
    return productos;
  }

  async update(id: number, body: UpdateProducto) {
    const producto = await this.productoRepository.findOneBy({ id });
    if (!producto) throw new NotFoundException('Producto no encontrado');
    const { categoriaId, ...prod } = body;
    Object.assign(producto, prod);
    const cat = await this.categoriaRepository.findOne({
      where: { id: categoriaId },
    });
    if (!cat) throw new NotFoundException('Categoria no encontrada');

    producto.categoria = cat;
    await this.productoRepository.update(id, producto);
    return this.getOne(id);
  }

  async getAlertasStockBajo() {
    const productos = await this.productoRepository
      .createQueryBuilder('producto')
      .where('producto.stock <= producto.umbral_minimo')
      .getMany();

    if (productos.length === 0) {
      throw new NotFoundException(
        'No se encontraron productos con stock bajo.',
      );
    }
    return productos;
  }
}