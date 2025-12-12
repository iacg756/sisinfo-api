import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entity/usuario.entity';
import { UpdateUsuario } from 'src/usuario/entity/dtos/UpdateUsuario.dto';
import { HashingService } from 'src/common/hashing/hashing.service';
import { Rol } from 'src/rol/entity/rol.entity';
import { CreateUsuario } from './entity/dtos/CreateUsuario.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { PaginationResult } from 'src/common/interface/paginationResult.interface';
import { paginate } from 'src/common/helpers/pagination.helper';
import { CarritoCompraService } from 'src/carrito_compra/carrito_compra.service';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private userRepository: Repository<Usuario>,
    private hashingService: HashingService,
    @InjectRepository(Rol)
    private rolRepository: Repository<Rol>,
    private readonly carritoService: CarritoCompraService,
  ) { }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.userRepository, {
      query,
      allowedSearchableFields: ['ci', 'nombre', 'email', 'rol.nombre'],
      relations: ['rol', 'creador'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async findById(id: number) {
    const user = (await this.userRepository.findBy({ id }))[0];
    if (!user) throw new NotFoundException("Usuario no encontrado");
    return user
  }
  
  async create(body: CreateUsuario) {
    const Hash = await this.hashingService.hash(body.password);
    const rol = await this.rolRepository.findOne({ where: { id: body.rolId } });
    if (!rol) throw new NotFoundException("Rol inexistente");
    var user = this.userRepository.create({
      ...body,
      passwordHash: Hash,
      rol: rol == null ? undefined : rol,
    });
    await this.userRepository.save(user);
    const { passwordHash, ...result } = user;
    await this.carritoService.crearCarritoParaUsuario(result.id);
    return result;
  }

  async delete(id: number) {
    return await this.userRepository.delete(id);
  }

  async update(id: number, body: UpdateUsuario) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new Error('Usuario no encontrado');
    }
    const { password, rolId, ...Body } = body;
    Object.assign(user, Body);
    if (password) {
      user.passwordHash = await this.hashingService.hash(password);
    }

    if (rolId) {
      const roleEntity = await this.rolRepository.findOne({
        where: { id: rolId },
      });
      if (!roleEntity) {
        throw new Error('Rol no encontrado');
      }
      user.rol = roleEntity;
    }

    await this.userRepository.save(user);
    const { passwordHash, ...result } = user;
    return result;
  }

  async reporteCompletoUsuarios() {
    const usuarios = await this.userRepository.find({ relations: ['rol', 'creador'] });
    const hoy = new Date();

    const detalle = usuarios.map(usuario => {
      const diasDesdeRegistro = Math.floor((hoy.getTime() - usuario.creadoEn.getTime()) / (1000 * 60 * 60 * 24));
      const perfilCompleto = !!(usuario.telefono && usuario.direccion);

      return {
        id: usuario.id,
        ci: usuario.ci,
        nombre: usuario.nombre,
        email: usuario.email,
        telefono: usuario.telefono || 'N/A',
        direccion: usuario.direccion || 'N/A',
        rol: usuario.rol.nombre,
        creado_en: usuario.creadoEn,
        dias_desde_registro: diasDesdeRegistro,
        creado_por: usuario.creador ? usuario.creador.nombre : 'Sistema/Registro Público',
        perfil_completo: perfilCompleto ? 'Completo' : 'Incompleto',
      };
    });

    const resumen = {
      total_usuarios: usuarios.length,
      usuarios_por_rol: detalle.reduce((acc, u) => {
        acc[u.rol] = (acc[u.rol] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      perfiles_incompletos: detalle.filter(u => u.perfil_completo === 'Incompleto').length,
      nuevos_usuarios_mes: detalle.filter(u => u.dias_desde_registro <= 30).length,
      promedio_dias_antiguedad: detalle.length > 0 
        ? Math.round(detalle.reduce((acc, u) => acc + u.dias_desde_registro, 0) / detalle.length) 
        : 0
    };

    return {
      resumen,
      detalle
    };
  }
}