import { 
  Injectable, 
  UnauthorizedException ,
  BadRequestException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../usuario/entity/usuario.entity';
import { HashingService } from '../common/hashing/hashing.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Rol } from 'src/rol/entity/rol.entity';
import { JwtService } from '@nestjs/jwt';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly userRepository: Repository<Usuario>,
    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>,
    private readonly carritoService: CarritoCompraService,
    private readonly hashingService: HashingService,
    private jwtService: JwtService,

  ) { }

  async register(registerDto: RegisterDto) {
    const hashedPassword = await this.hashingService.hash(
      registerDto.password,
    );
    const role = await this.rolRepository.findOne({ where: { nombre: "cliente" } });
    var user = this.userRepository.create({
      ...registerDto,
      passwordHash: hashedPassword,
      rol: role == null ? undefined : role,
    });

    try {
      await this.userRepository.save(user);
      const { passwordHash, ...result } = user;
      await this.carritoService.createCarritoParaUsuario(result.id);
      return result
    }
    catch (error) {
      throw new BadRequestException('Correo ya en uso por otra cuenta');
    }
  }

  async login(loginDto: LoginDto) {

    const user = await this.userRepository
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.rol", "rol")
      .addSelect(["user.id", "user.email", "user.passwordHash", "user.nombre", "user.foto_url", "user.telefono", "user.direccion"])
      .where("user.email = :email", { email: loginDto.email })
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

    const refreshToken = this.jwtService.sign(
      { id: user.id },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
    );

    const payload = {
      id: user.id,
      nombre: user.nombre,
      rol_id: user.rol.id,
      rol: user.rol.nombre,
      email: user.email,
    };

    const hashedRefreshToken = await this.hashingService.hash(refreshToken);
    user.refresh_token = hashedRefreshToken;
    await this.userRepository.save(user);

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: refreshToken,
      usuario: {
        id: user.id,
        nombre: user.nombre,
        rol_id: user.rol.id,
        rol: user.rol.nombre,
        email: user.email,
        foto_url: user.foto_url,
        telefono: user.telefono,
        direccion: user.direccion,
      },
    };
  }

  async logout(userId: number) {
    await this.userRepository.update({ id: userId }, { refresh_token: "" });
    return { message: 'Logged out successfully' };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.id },
        relations: ['rol'],
      });

      if (!user || !user.refresh_token) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const isRefreshTokenValid = await this.hashingService.compare(
        refreshToken,
        user.refresh_token,
      );

      if (!isRefreshTokenValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newPayload = {
        id: user.id,
        nombre: user.nombre,
        rol_id: user.rol.id,
        rol: user.rol.nombre,
        email: user.email,
      };

      const newRefreshToken = this.jwtService.sign(
        { id: user.id },
        { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
      );

      const hashedRefreshToken = await this.hashingService.hash(newRefreshToken);
      user.refresh_token = hashedRefreshToken;
      await this.userRepository.save(user);

      return {
        access_token: this.jwtService.sign(newPayload),
        refresh_token: newRefreshToken,
        usuario: {
          id: user.id,
          nombre: user.nombre,
          rol_id: user.rol.id,
          rol: user.rol.nombre,
          email: user.email,
          foto_url: user.foto_url,
          telefono: user.telefono,
          direccion: user.direccion,
        },
      };
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async checkStatus(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['rol'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      usuario: {
        id: user.id,
        nombre: user.nombre,
        rol_id: user.rol.id,
        rol: user.rol.nombre,
        email: user.email,
        foto_url: user.foto_url,
        telefono: user.telefono,
        direccion: user.direccion,
      },
    };
  }

}