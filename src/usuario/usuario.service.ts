import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {Usuario} from './entity/usuario.entity'
import { UpdateDto } from 'src/authentication/dto/update.dto';
import { HashingService } from 'src/common/hashing/hashing.service';
import { Rol } from 'src/rol/entity/rol.entity';
import { CreateUsuarioDto } from 'src/types';
@Injectable()
export class UsuarioService{
    constructor(
        @InjectRepository(Usuario)
        private userRepository: Repository<Usuario>,
        private hashingService:HashingService,
        @InjectRepository(Rol)
        private rolRepository:Repository<Rol>
    ) {}

    getAll(){
        return this.userRepository.find();
    }

    async create(body:CreateUsuarioDto){
        const passwordHash = await this.hashingService.hash(body.password);
        const rol = await this.rolRepository.findOne({ where: { id: body.rolId } });
        var user = this.userRepository.create({
        ...body,
        passwordHash,
        rol:rol==null? undefined:rol,
        });
        return await this.userRepository.save(user);
    }

    async delete(id: number){
        return await this.userRepository.delete(id);
    }

    async update(id:number,body:UpdateDto){
        var user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        const { password, newRol, ...Body } = body;
        Object.assign(user,Body);
        if (password) {
            user.passwordHash = await this.hashingService.hash(password);
        }
    
        if (newRol) {
            const roleEntity = await this.rolRepository.findOne({ where: { nombre: newRol } });
            if (!roleEntity) {
                throw new Error('Rol no encontrado');
            }
            user.rol = roleEntity;
        }
    
        return await this.userRepository.save(user);
    }
}

