import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Proveedor } from './entity/proveedor.entity';
import { CreateProveedor } from './entity/dtos/CreateProveedor.dto';
import { UpdateProveedor } from './entity/dtos/UpdateProveedor.dto';
import { Producto } from 'src/producto/entity/producto.entity';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { PaginationResult } from '../common/interface/paginationResult.interface';
import { paginate } from '../common/helpers/pagination.helper';

@Injectable()
export class ProveedorService {
  constructor(
    @InjectRepository(Proveedor)
    private proveedorRepository: Repository<Proveedor>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.proveedorRepository, {
      query,
      allowedSearchableFields: ['nombre', 'email', 'telefono'],
      relations: ['productos'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async searchByName(search: string) {
    const proveedores = await this.proveedorRepository
      .createQueryBuilder('proveedor')
      .where('LOWER(proveedor.nombre) LIKE :name', {
        name: `%${search.toLowerCase()}%`,
      })
      .getMany();

    if (proveedores.length == 0) {
      throw new NotFoundException(
        `No se encontró ningun proveedor con nombre que contenga ${search}`,
      );
    }
    return proveedores;
  }

  async getOne(id: number) {
    const proveedor = await this.proveedorRepository.findOneBy({ id });
    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');
    return proveedor;
  }

  async create(body: CreateProveedor) {
    const existe = await this.proveedorRepository.findOneBy({
      nombre: body.nombre,
    });
    if (existe) throw new Error('Ya existe un proveedor con ese nombre.');

    const newProveedor = this.proveedorRepository.create({
      nombre: body.nombre,
      telefono: body.telefono,
      email: body.email,
      direccion: body.direccion,
    });
    return await this.proveedorRepository.save(newProveedor);
  }

  async delete(id: number) {
    const proveedor = await this.proveedorRepository.findOne({
      where: { id },
      relations: ['productos'],
    });

    if (!proveedor) throw new NotFoundException('Proveedor no encontrado');

    if (proveedor.productos && proveedor.productos.length > 0) {
      await this.productoRepository.remove(proveedor.productos);
    }

    return await this.proveedorRepository.remove(proveedor);
  }

    async update(id:number, body:UpdateProveedor){
        const proveedor = await this.proveedorRepository.findOneBy({id});
        if(!proveedor) throw new NotFoundException('Proveedor no encontrado');
        proveedor.nombre = body.nombre;
        proveedor.telefono = body.telefono;
        proveedor.email = body.email;
        proveedor.direccion = body.direccion;
        await this.proveedorRepository.save(proveedor);
        return this.getOne(id);
    }
}
