// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../usuario/entity/usuario.entity';
import { HashingService } from '../common/hashing/hashing.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly userRepository: Repository<Usuario>,
    private readonly hashingService: HashingService, 
  ) {}
  
  async register(registerDto: RegisterDto) {
    const hashedPassword = await this.hashingService.hash(
      registerDto.password,
    );
    var user = this.userRepository.create({
    ...registerDto,
      passwordHash: hashedPassword,
    });
    
    try{
    await this.userRepository.save(user);
    const { passwordHash, ...result } = user;
    return result;
    }
    catch(error){
        throw Error("Correo ya en uso por otra cuenta");
    }
  }


async login(loginDto: LoginDto) {

  //Corregir y retornar un JWT para poder dar permisos de admin, cliente, repartidor, etc
    const user = await this.userRepository
      .createQueryBuilder('user')
      .where('user.email = :email', { email: loginDto.email })
      .addSelect('user.passwordHash') 
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const isPasswordValid = await this.hashingService.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const { passwordHash, ...result } = user;
    return result; 
  }
}