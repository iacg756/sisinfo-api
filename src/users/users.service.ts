import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {User} from './entity/user.entity'

@Injectable()
export class UserService{
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) {}

    getAll(){
         return this.userRepository.find();
    }

    async create(body:Partial<User>){
    const newUser = this.userRepository.create(body);
    return await this.userRepository.save(newUser);
    }

    async delete(id: number){
        return await this.userRepository.delete(id);
    }
}

