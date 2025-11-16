
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../usuario/entity/usuario.entity';
import { HashingService } from '../common/hashing/hashing.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Rol } from 'src/rol/entity/rol.entity';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly userRepository: Repository<Usuario>,
    @InjectRepository(Rol)
    private readonly rolRepository:Repository<Rol>,
    private readonly carritoService:CarritoCompraService,
    private readonly hashingService: HashingService, 
    
  ) {}
  
  async register(registerDto: RegisterDto) {
    const hashedPassword = await this.hashingService.hash(
      registerDto.password,
    );
    const role = await this.rolRepository.findOne({ where: { nombre: "Cliente" } });
    var user = this.userRepository.create({
    ...registerDto,
      passwordHash: hashedPassword,
      rol:role==null? undefined:role,
    });
    
    try{
    await this.userRepository.save(user);
    const { passwordHash, ...result } = user;
    await this.carritoService.crearCarritoParaUsuario(result.id);
    return result
    }
    catch(error){
        throw Error("Correo ya en uso por otra cuenta");
    }
  }


async login(loginDto: LoginDto) {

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