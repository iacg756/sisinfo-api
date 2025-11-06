import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {Usuario} from './entity/usuario.entity'

@Injectable()
export class UserService{
    constructor(
        @InjectRepository(Usuario)
        private userRepository: Repository<Usuario>,
    ) {}

    getAll(){
         return this.userRepository.find();
    }

    async create(body:Partial<Usuario>){
    const newUser = this.userRepository.create(body);
    return await this.userRepository.save(newUser);
    }

    async delete(id: number){
        return await this.userRepository.delete(id);
    }
}

