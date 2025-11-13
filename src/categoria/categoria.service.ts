import { Injectable ,NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './entity/categoria.entity';
import { UpdateCategoriaDto } from './entity/dtos/UpdateCategoria.dto';
import { CreateCategoria } from './entity/dtos/CreateCategoria.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { PaginationResult } from 'src/common/interface/paginationResult.interface';
import { paginate } from 'src/common/helpers/pagination.helper';
@Injectable()
export class CategoriaService {
    constructor(
        @InjectRepository(Categoria)
        private categoriaRepository: Repository<Categoria>,
    ) {}


  async findAll(query: PaginationQueryDto) {
    return await paginate(this.categoriaRepository, {
      query,
      allowedFilterableFields: [
        'descripcion'
      ],
      allowedSearchableFields: [
        'nombre'
      ],
      relations: ['categoria', 'proveedor'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

    async getAll(){
        const found=await this.categoriaRepository.find();
        return found
    }

    async getOne(id: number){
        const foundById = await this.categoriaRepository.findOneBy({ id });
        if (!foundById) throw new NotFoundException(`Categoria no encontrada`);
        return foundById;
    }

    async create(body:CreateCategoria){
       const exists = await this.categoriaRepository.findOneBy({ nombre: body.nombre });
       if (exists) throw new Error('Ya existe una categoría con ese nombre.');

       const categoria = this.categoriaRepository.create({
          nombre: body.nombre,
          descripcion: body.descripcion,
       });
       return await this.categoriaRepository.save(categoria);
    }

    async delete(id: number){
        return await this.categoriaRepository.delete(id);
    }

    async searchByName(search: string) {
       const categorias= await this.categoriaRepository
       .createQueryBuilder('categoria')
       .where('LOWER(categoria.nombre) LIKE :name', { name: `%${search.toLowerCase()}%` })
       .getMany();

       if(categorias.length==0){
        throw new NotFoundException(`No se encontró ninguna categoría con nombre que contenga ${search}`)
       }
       return categorias;
    }
    async update(id: number, body: UpdateCategoriaDto) {
       const categoria = await this.categoriaRepository.findOneBy({ id });
       if (!categoria) throw new NotFoundException('Categoría no encontrada');
       const updateData: Partial<Categoria> = {};
       if (body.nombre) updateData.nombre = body.nombre;
       if (body.descripcion) updateData.descripcion = body.descripcion;

       await this.categoriaRepository.update(id, updateData);
       return this.getOne(id); 
    }

    // metodo para obtener los productos de una categoria
    //async getProductsByCategoria(id:number){
    //    const categoria=await this.categoriaRepository.findOne({
    //        where:{id},
    //        relations:['productos'],
    //    });
    //    if(!categoria){
    //        throw new NotFoundException('categoria no encontrada');
    //    }
    //    return categoria.productos;
    //}
}
