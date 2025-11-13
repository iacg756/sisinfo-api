import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {Usuario} from './entity/usuario.entity'
import { UpdateUsuario } from 'src/usuario/entity/dtos/UpdateUsuario.dto';
import { HashingService } from 'src/common/hashing/hashing.service';
import { Rol } from 'src/rol/entity/rol.entity';
import { CreateUsuario } from './entity/dtos/CreateUsuario.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { PaginationResult } from 'src/common/interface/paginationResult.interface';
import { paginate } from 'src/common/helpers/pagination.helper';
@Injectable()
export class UsuarioService{
    constructor(
        @InjectRepository(Usuario)
        private userRepository: Repository<Usuario>,
        private hashingService:HashingService,
        @InjectRepository(Rol)
        private rolRepository:Repository<Rol>
    ) {}

      async findAllPaginated(
        query: PaginationQueryDto,
      ): Promise<PaginationResult<Usuario>> {
        
        return paginate<Usuario>(this.userRepository, {
          query: query,
    
          allowedSearchableFields: ['nombre', 'ci', 'email',"rol",'id'], 
        });
      }
      
    getAll(){
        return this.userRepository.find();
    }

    async create(body:CreateUsuario){
        const Hash = await this.hashingService.hash(body.password);
        const rol = await this.rolRepository.findOne({ where: { id: body.rolId } });
        if(!rol) throw new NotFoundException("Rol inexistente");
        var user = this.userRepository.create({
        ...body,
        passwordHash:Hash,
        rol:rol==null? undefined:rol,
        });
        await this.userRepository.save(user);
        const { passwordHash, ...result } = user;
        return result;
    }

    async delete(id: number){
        return await this.userRepository.delete(id);
    }

    async update(id:number,body:UpdateUsuario){
        var user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        const { password, rolId, ...Body } = body;
        Object.assign(user,Body);
        if (password) {
            user.passwordHash = await this.hashingService.hash(password);
        }
    
        if (rolId) {
            const roleEntity = await this.rolRepository.findOne({ where: { id: rolId } });
            if (!roleEntity) {
                throw new Error('Rol no encontrado');
            }
            user.rol = roleEntity;
        }
    
        await this.userRepository.save(user);
        const { passwordHash, ...result } = user;
        return result;
    }
}

