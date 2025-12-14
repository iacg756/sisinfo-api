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
import { Proveedor } from 'src/proveedor/entity/proveedor.entity';
import { ReduceStock } from './entity/dtos/ReduceStock.dto';
import { AlertaService } from 'src/alerta/alerta.service';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { In } from 'typeorm';
import { Alerta } from 'src/alerta/entity/alerta.entity';


@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
    @InjectRepository(Proveedor)
    private proveedorRepository: Repository<Proveedor>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Alerta)
    private alertaRepository: Repository<Alerta>,
  ) { }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.productoRepository, {
      query,
      allowedSearchableFields: ['nombre', 'codigo', 'descripcion'],
      relations: ['categoria', 'proveedor'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async create(body: CreateProducto) {
    const proveedor = await this.proveedorRepository.findOneBy({
      id: body.proveedorId,
    });

    if (!proveedor) throw new NotFoundException('Proveedor inexistente');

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
      proveedor: proveedor,
      estado_disponibilidad: body.estado_disponibilidad,
      stock: body.stock,
      umbral_minimo: body.umbral_minimo,
      foto_url: body.foto_url,
    });

    return await this.productoRepository.save(newProducto);
  }

  async delete(id: number) {
    const producto = await this.productoRepository.findOneBy({ id });
    if (!producto) throw new NotFoundException('Producto no encontrado');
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
    const { categoriaId, proveedorId, ...prod } = body;
    Object.assign(producto, prod);

    const cat = await this.categoriaRepository.findOne({
      where: { id: categoriaId },
    });

    if (!cat) throw new NotFoundException('Categoria no encontrada');

    producto.categoria = cat;

    const prov = await this.proveedorRepository.findOne({
      where: { id: proveedorId },
    });

    if (!prov) throw new NotFoundException('Proveedor no encontrado');

    producto.proveedor = prov;
    await this.productoRepository.update(id, producto);
    return this.getOne(id);
  }

  async verifyStock() {
    const productos = await this.productoRepository.find();
    for (const item of productos) {
      const producto = await this.productoRepository.findOneBy({
        id: item.id
      });

      if (!producto)
        throw new NotFoundException(
          `Producto con ID ${item.id} no encontrado`
        );

      if (producto.stock < producto.umbral_minimo) {
        const usuarios = await this.usuarioRepository.find({
          where: {
            rol: {
              nombre: In(['Admin', 'Almacen', 'Ventas'])
            }
          },
          relations: ['rol']
        });
        for (const usuario of usuarios) {
          const alerta = this.alertaRepository.create({
            titulo: `Stock bajo para producto ID ${producto.id}`,
            descripcion: `El stock del producto ${producto.nombre} ha alcanzado el umbral mínimo. Stock actual: ${producto.stock}`,
            usuario_Id: usuario.id
          });
          await this.alertaRepository.save(alerta);
        }
      }
      if (producto.stock == 0) {
        producto.estado_disponibilidad = 'agotado';
      }
      await this.productoRepository.save(producto);
    }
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

  async reporteCompletoProductos() {
    const productos = await this.productoRepository.find({ relations: ['categoria', 'proveedor'] });

    const detalle = productos.map(producto => {
      const valor_stock = Number(producto.precio) * producto.stock;
      
      let estado_texto = 'Disponible';
      if (producto.stock === 0) {
        estado_texto = 'Agotado';
      } else if (producto.stock <= producto.umbral_minimo) {
        estado_texto = 'Stock Bajo';
      }

      return {
        id: producto.id,
        codigo: producto.codigo,
        nombre: producto.nombre,
        categoria: producto.categoria ? producto.categoria.nombre : 'Sin Categoría',
        proveedor: producto.proveedor ? producto.proveedor.nombre : 'Sin Proveedor',
        precio_unitario: Number(producto.precio),
        stock_actual: producto.stock,
        umbral_minimo: producto.umbral_minimo,
        valor_stock: valor_stock,
        estado: estado_texto,
      };
    });

    const resumen = {
      total_productos: productos.length,
      productos_por_categoria: detalle.reduce((acc, p) => {
        acc[p.categoria] = (acc[p.categoria] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      total_agotados: detalle.filter(p => p.stock_actual === 0).length,
      total_stock_bajo: detalle.filter(p => p.estado === 'Stock Bajo').length,
      valor_total_inventario: detalle.reduce((acc, p) => acc + p.valor_stock, 0),
    };

    return {
      resumen,
      detalle
    };
  }
}
