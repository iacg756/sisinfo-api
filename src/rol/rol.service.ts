import { Injectable ,NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol } from './entity/rol.entity';
import { CreateRol } from './entity/dtos/CreateRol.dto';
@Injectable()
export class RolService{

    constructor(
        @InjectRepository(Rol)
        private readonly rolRepository:Repository<Rol>,
    ){}
    async getAll(){
        var found=await this.rolRepository.find();
        if(found.length==0) throw new NotFoundException("No existen roles");
        return found
    }
    
    async getOne(id: number){
        const foundById = await this.rolRepository.findOneBy({ id });
        if (!foundById) throw new NotFoundException(`Rol no encontrado`);
        return foundById;
    }

    async createRol(body: CreateRol){
        const newRol = await this.rolRepository.create({
            nombre: body.nombre,
            descripcion: body.descripcion
        });
        return await this.rolRepository.save(newRol);
    }
}